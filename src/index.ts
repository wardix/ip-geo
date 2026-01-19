import { Hono } from 'hono';
import { basicAuth } from 'hono/basic-auth';
import { config } from './config';
import lookup from './routes/lookup';
import ranges from './routes/ranges';

const app = new Hono();

// Basic Auth middleware
app.use('*', basicAuth({
    username: config.auth.username,
    password: config.auth.password,
}));

// Routes
app.route('/lookup', lookup);
app.route('/ranges', ranges);

// Health check (no auth)
app.get('/health', (c) => c.json({ status: 'ok' }));

console.log(`Server running on port ${config.port}`);

export default {
    port: config.port,
    fetch: app.fetch,
};
