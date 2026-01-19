import { Hono } from 'hono';
import { getCountryCode } from '../services/geolocation';

const lookup = new Hono();

const IP_REGEX = /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\.(?!$)|$)){4}$/;
const IPV6_REGEX = /^([0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}$/;

function isValidIP(ip: string): boolean {
    return IP_REGEX.test(ip) || IPV6_REGEX.test(ip);
}

lookup.get('/', async (c) => {
    const ip = c.req.query('ip');

    if (!ip) {
        return c.json({ error: 'Missing ip parameter' }, 400);
    }

    if (!isValidIP(ip)) {
        return c.json({ error: 'Invalid IP address format' }, 400);
    }

    const countryCode = await getCountryCode(ip);

    if (!countryCode) {
        return c.json({ error: 'Could not determine country code' }, 404);
    }

    return c.json({ ip, countryCode });
});

export default lookup;
