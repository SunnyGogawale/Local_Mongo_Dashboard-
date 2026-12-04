
import { MongoClient, ObjectId } from 'mongodb';
import { randomUUID } from 'node:crypto';
import { poolTracker } from './poolTracker.js';

const MAX_HISTORY = 1000;

function safeError(error) {
  return error?.name || 'MongoDBError';
}

export class MongoManager {
  constructor() {
    this.servers = new Map();
    this.clients = new Map();
    this.history = [];
  }

  record(serverId, action, status, actor = 'system') {
    const event = {
      id: randomUUID(),
      serverId,
      action,
      status,
      actor,
      timestamp: new Date().toISOString()
    };

    this.history.unshift(event);
    this.history.length = Math.min(
      this.history.length,
      MAX_HISTORY
    );

    return event;
  }

  publicServer(server) {
    const { uri, ...safe } = server;
    return safe;
  }

  register({ id = randomUUID(), name, uri }, actor) {
    if (this.servers.has(id)) {
      throw Object.assign(
        new Error('Server already exists'),
        { status: 409 }
      );
    }

    const server = {
      id,
      name,
      uri,
      status: 'Disconnected',
      createdAt: new Date().toISOString()
    };

    this.servers.set(id, server);
    this.record(id, 'REGISTER', 'SUCCESS', actor);

    return this.publicServer(server);
  }

  list() {
    return [...this.servers.values()]
      .map(server => this.publicServer(server));
  }

  getServer(id) {
    const server = this.servers.get(id);

    if (!server) {
      throw Object.assign(
        new Error('Server not found'),
        { status: 404 }
      );
    }

    return server;
  }

  async connect(id, actor = 'system') {
    const server = this.getServer(id);
    if (this.clients.has(id)) {
      try {
        await this.clients.get(id)
          .db('admin')
          .command({ ping: 1 });

        return this.publicServer(server);
      } catch {
        await this.disconnect(id, actor);
        poolTracker.remove(id);
      }
    }

    const client = new MongoClient(server.uri, {
      appName: 'MongoPulse',
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      retryReads: true
    });

    try {
      await client.connect();
      await client.db('admin').command({ ping: 1 });

      poolTracker.attach(id, client);
      this.clients.set(id, client);
      server.status = 'Connected';

      this.record(id, 'CONNECT', 'SUCCESS', actor);
      return this.publicServer(server);
    } catch (error) {
      await client.close().catch(() => {});
      server.status = 'Error';

      this.record(
        id, 'CONNECT', safeError(error), actor
      );

      throw Object.assign(
        new Error('MongoDB connection failed'),
        { status: 502 }
      );
    }
  }

  async disconnect(id, actor = 'system') {
    poolTracker.remove(id);
    const server = this.getServer(id);
    const client = this.clients.get(id);

    this.clients.delete(id);

    if (client) {
      await client.close().catch(() => {});
    }

    server.status = 'Disconnected';
    this.record(id, 'DISCONNECT', 'SUCCESS', actor);

    return this.publicServer(server);
  }

  async remove(id, actor) {
    await this.disconnect(id, actor);
    poolTracker.remove(id);
    this.servers.delete(id);
    this.record(id, 'REMOVE', 'SUCCESS', actor);
    return { removed: true };
  }

  async update(id, changes, actor) {
    const server = this.getServer(id);
    await this.disconnect(id, actor);
    

    if (changes.name !== undefined) {
      server.name = changes.name;
    }

    if (changes.uri !== undefined) {
      server.uri = changes.uri;
    }

    this.record(id, 'UPDATE', 'SUCCESS', actor);
    return this.publicServer(server);
  }

  client(id) {
    this.getServer(id);
    const client = this.clients.get(id);

    if (!client) {
      throw Object.assign(
        new Error('Server is not connected'),
        { status: 409 }
      );
    }

    return client;
  }

  async databases(id) {
    const client = this.client(id);

    const result = await client.db('admin')
      .command({
        listDatabases: 1,
        nameOnly: false,
        authorizedDatabases: true
      });

    return result.databases.map(db => ({
      name: db.name,
      sizeOnDisk: db.sizeOnDisk ?? null,
      empty: db.empty ?? null
    }));
  }

  async collections(id, database) {
    const client = this.client(id);

    const result = await client.db(database)
      .listCollections({}, { nameOnly: false })
      .toArray();

    return result.map(item => ({
      name: item.name,
      type: item.type,
      options: item.options || {}
    }));
  }

  async documents(id, database, collection, options) {
    const client = this.client(id);
    const col = client.db(database).collection(collection);

    const { page, limit } = options;
    const skip = (page - 1) * limit;

    const docs = await col.find(
      {},
      {
        maxTimeMS: 5000,
        batchSize: limit
      }
    )
      .sort({ _id: 1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    return {
      page,
      limit,
      hasMore: docs.length === limit,
      documents: JSON.parse(JSON.stringify(docs))
    };
  }

  async documentById(id, database, collection, hexId) {
    const client = this.client(id);

    if (!ObjectId.isValid(hexId)) {
      throw Object.assign(
        new Error('Invalid ObjectId'),
        { status: 400 }
      );
    }

    const doc = await client.db(database)
      .collection(collection)
      .findOne(
        { _id: new ObjectId(hexId) },
        { maxTimeMS: 5000 }
      );

    if (!doc) {
      throw Object.assign(
        new Error('Document not found'),
        { status: 404 }
      );
    }

    return JSON.parse(JSON.stringify(doc));
  }

  async indexes(id, database, collection) {
    const client = this.client(id);

    return client.db(database)
      .collection(collection)
      .listIndexes({ maxTimeMS: 5000 })
      .toArray();
  }

  async stats(id, database, collection) {
    const client = this.client(id);
    const col = client.db(database).collection(collection);

    const [count, indexes] = await Promise.all([
      col.estimatedDocumentCount({ maxTimeMS: 5000 }),
      col.listIndexes({ maxTimeMS: 5000 }).toArray()
    ]);

    return {
      database,
      collection,
      estimatedDocuments: count,
      indexes: indexes.length
    };
  }

  async monitor(id) {
    const server = this.getServer(id);

    if (!this.clients.has(id)) {
      return {
        ...this.publicServer(server),
        databases: [],
        metrics: null
      };
    }

    try {
      const client = this.client(id);
      const admin = client.db('admin');

      await admin.command({ ping: 1 });

      const [dbs, status] = await Promise.all([
        this.databases(id).catch(() => []),
        admin.command({ serverStatus: 1 })
          .catch(() => null)
      ]);

      const databases = await Promise.all(
        dbs.map(async db => {
          let collections = null;

          try {
            collections = (
              await this.collections(id, db.name)
            ).length;
          } catch {}

          return {
            id: `${id}:${db.name}`,
            serverId: id,
            name: db.name,
            collections,
            storageBytes: db.sizeOnDisk,
            status: 'Connected'
          };
        })
      );

      server.status = 'Connected';

      return {
        ...this.publicServer(server),
        databases,
        metrics: status ? {
          connections: status.connections?.current ?? null,
          availableConnections:
            status.connections?.available ?? null,
          reads: status.opcounters?.query ?? null,
          writes: status.opcounters?.insert ?? null,
          uptimeSeconds: status.uptime ?? null,
          networkBytesIn: status.network?.bytesIn ?? null,
          networkBytesOut: status.network?.bytesOut ?? null
        } : null
      };
    } catch {
      server.status = 'Error';

      return {
        ...this.publicServer(server),
        databases: [],
        metrics: null
      };
    }
  }

  async snapshot() {
    return {
      timestamp: new Date().toISOString(),
      servers: await Promise.all(
        [...this.servers.keys()].map(id =>
          this.monitor(id)
        )
      )
    };
  }

  getHistory(serverId) {
    return this.history
      .filter(e => !serverId || e.serverId === serverId)
      .slice(0, 200);
  }

  async shutdown() {
    await Promise.all(
      [...this.clients.values()].map(client =>
        client.close().catch(() => {})
      )
    );
    this.clients.clear();
  }
}

export const mongoManager = new MongoManager();
