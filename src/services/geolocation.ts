import { sql } from '../db';

function isIPv6(ip: string): boolean {
    return ip.includes(':');
}

function getIPv4Prefix24(ip: string): string {
    const octets = ip.split('.');
    return `${octets[0]}.${octets[1]}.${octets[2]}.0/24`;
}

function expandIPv6(ip: string): string {
    const parts = ip.split('::');
    let left = parts[0] ? parts[0].split(':') : [];
    let right = parts[1] ? parts[1].split(':') : [];

    const missing = 8 - left.length - right.length;
    const middle = Array(missing).fill('0000');

    const full = [...left, ...middle, ...right];
    return full.map(p => p.padStart(4, '0')).join(':');
}

function getIPv6Prefix48(ip: string): string {
    const expanded = expandIPv6(ip);
    const parts = expanded.split(':');
    return `${parts[0]}:${parts[1]}:${parts[2]}::/48`;
}

function getAutoPrefix(ip: string): string {
    return isIPv6(ip) ? getIPv6Prefix48(ip) : getIPv4Prefix24(ip);
}

export async function getCountryCode(ip: string): Promise<string | null> {
    // 1. Longest prefix match in local DB
    const result = await sql`
    SELECT country_code FROM ip_range_cache 
    WHERE network >>= ${ip}::inet 
    ORDER BY masklen(network) DESC 
    LIMIT 1
  `;

    if (result.length > 0) {
        return result[0].country_code;
    }

    // 2. Fallback to ip-api.com
    try {
        const res = await fetch(`http://ip-api.com/json/${ip}?fields=countryCode`);
        const data = await res.json() as { countryCode?: string };

        if (!data.countryCode) {
            return null;
        }

        // 3. Cache the result
        const network = getAutoPrefix(ip);
        await sql`
      INSERT INTO ip_range_cache (network, country_code, source) 
      VALUES (${network}::cidr, ${data.countryCode}, 'auto') 
      ON CONFLICT (network) DO NOTHING
    `;

        return data.countryCode;
    } catch {
        return null;
    }
}

export async function insertRange(network: string, countryCode: string): Promise<boolean> {
    try {
        await sql`
      INSERT INTO ip_range_cache (network, country_code, source) 
      VALUES (${network}::cidr, ${countryCode}, 'manual') 
      ON CONFLICT (network) DO UPDATE SET country_code = ${countryCode}, source = 'manual'
    `;
        return true;
    } catch {
        return false;
    }
}
