import { createBitcoinCoin } from 'madness-engine/props/bitcoin-coin';

/**
 * The coins: madness-engine's own Bitcoin coin (props/bitcoin-coin), the
 * same one in the engine's asset viewer. Memecoins are big ones rolling on
 * their edge at Daniela; SBF throws small ones.
 *
 * The coin stands on its edge facing +z, so it rolls along x: `rolling`
 * gives a holder whose +z is the way it rolls, the coin turned inside it.
 */
export function rollingCoin(GFX, { radius = 0.42, metal = 'gold' } = {}) {
  const coin = createBitcoinCoin(GFX, { radius, metal });
  const holder = new GFX.Group();
  const axle = new GFX.Group();
  axle.position.y = radius;
  axle.rotation.y = Math.PI / 2;
  axle.add(coin.group);
  holder.add(axle);
  coin.group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return {
    group: holder, radius,
    /** Rolled forward by `d` tiles. */
    roll(d) { coin.group.rotation.z -= d / radius; },
  };
}

/** A coin to throw: small, spinning end over end. */
export function thrownCoin(GFX, { radius = 0.24 } = {}) {
  const coin = createBitcoinCoin(GFX, { radius, metal: 'gold' });
  coin.group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return coin;
}
