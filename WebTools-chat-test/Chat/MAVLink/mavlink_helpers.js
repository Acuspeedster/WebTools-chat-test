// MAVLink Helper Module
// Provides queue management, rate limiting, and vehicle health monitoring

export class RateLimiter {
    constructor(maxMessages, intervalMs) {
        this.maxMessages = maxMessages;
        this.intervalMs = intervalMs;
        this.messageQueue = [];
    }

    async wait() {
        const now = Date.now();
        // Remove old messages outside the interval
        this.messageQueue = this.messageQueue.filter(
            timestamp => now - timestamp < this.intervalMs
        );

        if (this.messageQueue.length >= this.maxMessages) {
            const oldestMessage = this.messageQueue[0];
            const waitTime = this.intervalMs - (now - oldestMessage);
            if (waitTime > 0) {
                await new Promise(resolve => setTimeout(resolve, waitTime));
            }
        }

        this.messageQueue.push(Date.now());
    }
}

export class MAVLinkHelper {
    constructor(store, ws, mavlink) {
        this.store = store;
        this.ws = ws;
        this.mavlink = mavlink;
        this.message_queue = [];
        this.processing = false;
        this.rate_limiter = new RateLimiter(10, 1000); // 10 msgs/sec
    }

    // Queue messages to avoid overwhelming the vehicle
    async send_with_queue(message) {
        this.message_queue.push(message);
        if (!this.processing) {
            await this.process_queue();
        }
    }

    async process_queue() {
        this.processing = true;
        while (this.message_queue.length > 0) {
            const msg = this.message_queue.shift();
            await this.rate_limiter.wait();
            
            try {
                const buffer = this.mavlink.send(msg);
                const uint = new Uint8Array(buffer);
                if (this.ws && this.ws.readyState === WebSocket.OPEN) {
                    this.ws.send(uint);
                }
            } catch (error) {
                console.error('Error sending MAVLink message:', error);
            }
        }
        this.processing = false;
    }

    // Monitor vehicle health
    get_vehicle_health() {
        const heartbeat = this.store.get_latest_message(0); // HEARTBEAT
        const sys_status = this.store.get_latest_message(1); // SYS_STATUS
        const gps = this.store.get_latest_message(24); // GPS_RAW_INT
        const battery = this.store.get_latest_message(147); // BATTERY_STATUS

        let health = {
            connected: heartbeat !== null,
            battery_low: false,
            battery_percent: 100,
            gps_poor: false,
            gps_fix_type: 0,
            mode_safe: true,
            armed: false
        };

        if (heartbeat) {
            const armed_flag = (heartbeat.base_mode & 128) > 0; // MAV_MODE_FLAG_SAFETY_ARMED
            health.armed = armed_flag;
        }

        if (sys_status) {
            health.battery_percent = sys_status.battery_remaining || 100;
            health.battery_low = health.battery_percent < 20;
        }

        if (gps) {
            health.gps_fix_type = gps.fix_type || 0;
            health.gps_poor = health.gps_fix_type < 3; // Less than 3D fix
        }

        return health;
    }

    // Get formatted health status message
    get_health_status_message() {
        const health = this.get_vehicle_health();
        let messages = [];

        if (!health.connected) {
            messages.push("⚠️ Vehicle not connected");
        }

        if (health.battery_low) {
            messages.push(`🔋 Battery low: ${health.battery_percent}%`);
        }

        if (health.gps_poor) {
            messages.push(`📡 GPS fix poor: Type ${health.gps_fix_type}`);
        }

        if (health.armed) {
            messages.push("🔴 Vehicle is ARMED");
        } else {
            messages.push("🟢 Vehicle is disarmed");
        }

        return messages.length > 0 ? messages.join('\n') : "✅ All systems nominal";
    }

    // Check if it's safe to execute a command
    is_safe_to_command() {
        const health = this.get_vehicle_health();
        return health.connected && !health.battery_low && !health.gps_poor;
    }
}

export default MAVLinkHelper;
