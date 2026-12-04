
export class PoolTracker {
  constructor() {
    this.pools = new Map();
  }

  attach(serverId, client) {
    const state = {
      created: 0,
      closed: 0,
      checkedOut: 0,
      checkoutFailures: 0,
      pools: 0
    };

    this.pools.set(serverId, state);

    client.on('connectionPoolCreated', () => {
      state.pools++;
    });

    client.on('connectionPoolClosed', () => {
      state.pools = Math.max(0, state.pools - 1);
    });

    client.on('connectionCreated', () => {
      state.created++;
    });

    client.on('connectionClosed', () => {
      state.closed++;
    });

    client.on('connectionCheckedOut', () => {
      state.checkedOut++;
    });

    client.on('connectionCheckedIn', () => {
      state.checkedOut =
        Math.max(0, state.checkedOut - 1);
    });

    client.on('connectionCheckOutFailed', () => {
      state.checkoutFailures++;
    });
  }

  snapshot(serverId) {
    const state = this.pools.get(serverId);

    if (!state) return null;

    return {
      openConnections: Math.max(
        0,
        state.created - state.closed
      ),
      checkedOutConnections: state.checkedOut,
      checkoutFailures: state.checkoutFailures,
      pools: state.pools
    };
  }

  remove(serverId) {
    this.pools.delete(serverId);
  }
}

export const poolTracker = new PoolTracker();
