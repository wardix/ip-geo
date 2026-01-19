import { Hono } from 'hono';
import { insertRange } from '../services/geolocation';

const ranges = new Hono();

interface RangeBody {
    network: string;
    countryCode: string;
}

ranges.post('/', async (c) => {
    const body = await c.req.json<RangeBody>();

    if (!body.network || !body.countryCode) {
        return c.json({ error: 'Missing network or countryCode' }, 400);
    }

    if (!/^[A-Z]{2}$/.test(body.countryCode)) {
        return c.json({ error: 'countryCode must be 2 uppercase letters' }, 400);
    }

    const success = await insertRange(body.network, body.countryCode);

    if (!success) {
        return c.json({ error: 'Failed to insert range. Check network format.' }, 400);
    }

    return c.json({ success: true, network: body.network });
});

export default ranges;
