// Chat Analytics Module
// Tracks usage metrics, command statistics, and performance data

export class ChatAnalytics {
    constructor() {
        this.metrics = {
            total_messages: 0,
            user_messages: 0,
            assistant_messages: 0,
            commands_sent: 0,
            errors: 0,
            avg_response_time: 0,
            response_times: [],
            session_start: new Date(),
            last_activity: new Date(),
            function_calls: {},
            critical_commands: 0
        };

        // Load saved metrics from localStorage if available
        this.load_metrics();
    }

    // Log a message
    log_message(role) {
        this.metrics.total_messages++;
        if (role === 'user') {
            this.metrics.user_messages++;
        } else if (role === 'assistant') {
            this.metrics.assistant_messages++;
        }
        this.metrics.last_activity = new Date();
        this.save_metrics();
    }

    // Log a command with success status and duration
    log_command(command_name, success, duration) {
        this.metrics.commands_sent++;
        
        if (!success) {
            this.metrics.errors++;
        }

        if (duration !== undefined) {
            this.metrics.response_times.push(duration);
            // Keep only last 100 response times
            if (this.metrics.response_times.length > 100) {
                this.metrics.response_times.shift();
            }
            this.metrics.avg_response_time = 
                this.metrics.response_times.reduce((a, b) => a + b, 0) / 
                this.metrics.response_times.length;
        }

        this.metrics.last_activity = new Date();
        this.save_metrics();
    }

    // Log a function call
    log_function_call(function_name, success = true) {
        if (!this.metrics.function_calls[function_name]) {
            this.metrics.function_calls[function_name] = {
                count: 0,
                successes: 0,
                failures: 0
            };
        }

        this.metrics.function_calls[function_name].count++;
        if (success) {
            this.metrics.function_calls[function_name].successes++;
        } else {
            this.metrics.function_calls[function_name].failures++;
        }

        this.save_metrics();
    }

    // Log a critical command
    log_critical_command(command_name) {
        this.metrics.critical_commands++;
        this.log_function_call(command_name + '_CRITICAL');
        this.save_metrics();
    }

    // Get comprehensive report
    get_report() {
        const session_duration = new Date() - this.metrics.session_start;
        const hours = Math.floor(session_duration / 3600000);
        const minutes = Math.floor((session_duration % 3600000) / 60000);

        return {
            session_duration: `${hours}h ${minutes}m`,
            total_messages: this.metrics.total_messages,
            user_messages: this.metrics.user_messages,
            assistant_messages: this.metrics.assistant_messages,
            commands_sent: this.metrics.commands_sent,
            errors: this.metrics.errors,
            error_rate: this.metrics.commands_sent > 0 
                ? ((this.metrics.errors / this.metrics.commands_sent) * 100).toFixed(2) + '%'
                : '0%',
            avg_response_time: this.metrics.avg_response_time.toFixed(0) + 'ms',
            critical_commands: this.metrics.critical_commands,
            function_calls: this.metrics.function_calls,
            last_activity: this.metrics.last_activity.toLocaleString()
        };
    }

    // Get formatted HTML report
    get_html_report() {
        const report = this.get_report();
        
        let html = '<div class="stats-container">';
        html += '<h4>📊 Session Statistics</h4>';
        html += '<div class="stats-grid">';
        
        html += `<div class="stat-item">
                    <div class="stat-label">Session Duration</div>
                    <div class="stat-value">${report.session_duration}</div>
                 </div>`;
        
        html += `<div class="stat-item">
                    <div class="stat-label">Total Messages</div>
                    <div class="stat-value">${report.total_messages}</div>
                 </div>`;
        
        html += `<div class="stat-item">
                    <div class="stat-label">Commands Sent</div>
                    <div class="stat-value">${report.commands_sent}</div>
                 </div>`;
        
        html += `<div class="stat-item">
                    <div class="stat-label">Error Rate</div>
                    <div class="stat-value">${report.error_rate}</div>
                 </div>`;
        
        html += `<div class="stat-item">
                    <div class="stat-label">Avg Response</div>
                    <div class="stat-value">${report.avg_response_time}</div>
                 </div>`;
        
        html += `<div class="stat-item">
                    <div class="stat-label">Critical Commands</div>
                    <div class="stat-value">${report.critical_commands}</div>
                 </div>`;
        
        html += '</div></div>';
        
        return html;
    }

    // Save metrics to localStorage
    save_metrics() {
        try {
            localStorage.setItem('chat_analytics', JSON.stringify(this.metrics));
        } catch (error) {
            console.error('Failed to save analytics:', error);
        }
    }

    // Load metrics from localStorage
    load_metrics() {
        try {
            const saved = localStorage.getItem('chat_analytics');
            if (saved) {
                const loaded = JSON.parse(saved);
                this.metrics = {
                    ...this.metrics,
                    ...loaded,
                    session_start: new Date(loaded.session_start),
                    last_activity: new Date(loaded.last_activity)
                };
            }
        } catch (error) {
            console.error('Failed to load analytics:', error);
        }
    }

    // Reset all metrics
    reset() {
        this.metrics = {
            total_messages: 0,
            user_messages: 0,
            assistant_messages: 0,
            commands_sent: 0,
            errors: 0,
            avg_response_time: 0,
            response_times: [],
            session_start: new Date(),
            last_activity: new Date(),
            function_calls: {},
            critical_commands: 0
        };
        this.save_metrics();
    }
}

export default ChatAnalytics;
