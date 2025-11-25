## Chat Tool - ArduPilot AI Assistant

An advanced OpenAI-powered chat interface for controlling and monitoring ArduPilot vehicles via MAVLink protocol. This tool enables natural language vehicle control, real-time telemetry monitoring, and intelligent command scheduling.

---

## Features

### Core Capabilities
- 🤖 **AI-Powered Control**: Natural language commands via OpenAI Assistant API
- 📡 **MAVLink Integration**: Real-time vehicle communication and control
- ⏰ **Wakeup Timers**: Schedule commands and checks for future execution
- 💾 **Conversation Persistence**: Auto-save and restore chat history
- 🎤 **Voice Control**: Speech-to-text input and text-to-speech responses
- 📊 **Analytics Dashboard**: Track usage statistics and performance metrics
- 🔒 **Safety Features**: Critical command confirmation and pre-flight checks
- 🚀 **Quick Commands**: One-click access to common vehicle operations

### Safety & Monitoring
- Battery level warnings
- GPS fix quality monitoring
- Vehicle health status indicators
- Critical command confirmation dialogs
- Rate-limited MAVLink message transmission
- Vehicle arming status display

---

## Setup Instructions

### 1. Prerequisites
- Modern web browser (Chrome, Firefox, Edge)
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))
- MAVLink connection (MAVProxy, Mission Planner, etc.)

### 2. OpenAI Assistant Setup
1. Create an OpenAI Assistant named "ArduPilot Vehicle Control via MAVLink"
2. Configure it with vehicle control functions and MAVLink protocol knowledge
3. Copy your OpenAI API key

### 3. Launch the Tool
```bash
# Option 1: Open directly in browser
# Simply open index.html in your browser

# Option 2: Use local server (recommended)
cd Chat
python -m http.server 8000
# Then visit: http://localhost:8000
```

### 4. Connect to Vehicle
1. Enter your OpenAI API key in the interface
2. Ensure MAVProxy or similar is running with WebSocket support:
   ```bash
   mavproxy.py --master=/dev/ttyUSB0 --out=udp:127.0.0.1:14550 --load-module=webserver
   ```
3. Click "Connect" to establish MAVLink connection
4. Wait for heartbeat confirmation

---

## Usage Guide

### Basic Commands

**Vehicle Status**
```
User: "What's my current altitude?"
Assistant: "Your current altitude is 15.5 meters above sea level and 10.2 meters above home."

User: "What is my battery level?"
Assistant: "Battery is at 87% with an estimated 23 minutes of flight time remaining."
```

**Vehicle Control**
```
User: "Arm the vehicle"
Assistant: "⚠️ This is a critical command. I've sent the ARM command. The vehicle is now armed."

User: "Switch to guided mode"
Assistant: "I've sent the command to switch to GUIDED mode. The vehicle is now in GUIDED mode."

User: "Return to launch"
Assistant: "Initiating Return to Launch (RTL). The vehicle will autonomously return to the launch point."
```

**Scheduled Actions**
```
User: "Check the battery in 5 minutes"
Assistant: "Timer created. I'll check the battery in 5 minutes."
[5 minutes later]
Assistant: "WAKEUP: Battery check requested. Current battery is at 72%."
```

**Parameter Management**
```
User: "What is the RTL altitude?"
Assistant: "The RTL_ALT parameter is set to 1500 (15 meters)."

User: "Set the hover throttle to 0.4"
Assistant: "I've set MOT_THST_HOVER to 0.4. This is your new hover throttle estimate."
```

### Quick Commands

Use the quick command buttons for instant access:
- **Status**: Get comprehensive vehicle status
- **Altitude**: Check current altitude
- **Location**: Get GPS coordinates
- **Battery**: Check battery status
- **Arm**: Arm the vehicle ⚠️
- **Disarm**: Disarm the vehicle ⚠️
- **RTL**: Return to launch ⚠️
- **Mode**: Check current flight mode

### Voice Control

1. Click the **Rec** button (it will turn red)
2. Speak your command clearly
3. The text will appear in the input field
4. Click **Send** or press Enter

Enable voice responses in settings to hear the assistant's replies.

### Safety Features

**Critical Command Warnings**
- Commands that could affect flight safety require confirmation
- Includes: ARM, DISARM, TAKEOFF, LAND, RTL, mode changes
- Warning dialog shows command details before execution

**Pre-Flight Checks**
- Battery level must be above 20%
- GPS fix must be 3D or better (Type 3+)
- Vehicle must be responsive (recent heartbeat)
- Rate limiting prevents command flooding

**Health Indicators**
- 🟢 Green: All systems nominal
- 🟡 Yellow: Warning condition detected
- 🔴 Red: Critical issue requiring attention

---

## Advanced Features

### Conversation Management

**Auto-Save**
- Conversations are automatically saved to browser localStorage
- Survives page refreshes and browser restarts
- Accessible via "Load Previous Chat" on startup

**Export Options**
```javascript
// Export as text file
Click "Export" → Select "Text Format"

// Export as JSON
Click "Export" → Select "JSON Format"
```

**Clear History**
```javascript
Click "Clear Chat" → Confirm to delete all messages
```

### Analytics Dashboard

View session statistics:
- Total messages sent/received
- Commands executed
- Error rate
- Average response time
- Critical commands issued
- Function call breakdown

Access via the stats panel or by asking:
```
User: "Show me session statistics"
```

### Wakeup Timers

**Create Timer**
```
User: "Remind me to check altitude in 10 minutes"
Assistant: "Timer set for 10 minutes with message: check altitude"
```

**List Timers**
```
User: "What timers are active?"
Assistant: "Active timers: 
1. Check altitude - 8 minutes remaining
2. Battery check - 3 minutes remaining"
```

**Delete Timers**
```
User: "Delete all battery timers"
Assistant: "Deleted 2 timers matching 'battery'"
```

---

## Configuration

### MAVLink Connection

**WebSocket (Default)**
```
URL: ws://127.0.0.1:56781
Protocol: MAVLink 2.0
System ID: 254
Component ID: 190 (Mission Planner)
```

**Custom Connection**
```javascript
// Edit in index.html
<input type="text" id="mavlink-connect-url" value="ws://YOUR_IP:PORT">
```

### API Settings

**OpenAI Configuration**
```javascript
// In Chat.js
const OPENAI_MODEL = "gpt-4o"  // or "gpt-4", "gpt-3.5-turbo"
const OPENAI_ASSISTANT_NAME = "ArduPilot Vehicle Control via MAVLink"
```

### Rate Limiting
```javascript
// In mavlink_helpers.js
this.rate_limiter = new RateLimiter(10, 1000); // 10 messages per second
```

---

## Troubleshooting

### Connection Issues

**WebSocket Won't Connect**
```
1. Check MAVProxy is running with web module
2. Verify WebSocket URL is correct
3. Check firewall settings
4. Try: mavproxy.py --master=COM3 --out=udp:127.0.0.1:14550
```

**No Messages Received**
```
1. Check vehicle is powered on
2. Verify telemetry link is active
3. Look for heartbeat in debug output
4. Check system/component IDs match
```

### OpenAI Issues

**Assistant Not Found**
```
1. Verify API key is correct
2. Check assistant name matches exactly
3. Ensure assistant is created in your OpenAI account
4. Check API key has sufficient credits
```

**Slow Responses**
```
1. Check internet connection speed
2. OpenAI API may be experiencing high load
3. Try switching to a faster model (gpt-3.5-turbo)
4. Check browser console for errors
```

### Browser Compatibility

**Voice Features Not Working**
```
Chrome/Edge: Fully supported ✅
Firefox: Limited support ⚠️
Safari: Speech recognition not available ❌

Solution: Use Chrome or Edge for full voice features
```

**LocalStorage Full**
```
Error: "QuotaExceededError"
Solution: Clear chat history or export to free space
```

---

## API Reference

### Available Functions

The assistant can call these functions:

| Function | Description |
|----------|-------------|
| `get_vehicle_type` | Returns vehicle type (Copter, Plane, Rover) |
| `get_vehicle_state` | Gets armed status and flight mode |
| `get_vehicle_location_and_yaw` | Returns GPS position and heading |
| `get_parameter` | Retrieves parameter value(s) |
| `set_parameter` | Sets a parameter value |
| `get_all_parameters` | Returns all vehicle parameters |
| `send_mavlink_command_int` | Sends MAVLink command to vehicle |
| `set_wakeup_timer` | Schedules future action |
| `get_wakeup_timers` | Lists active timers |
| `delete_wakeup_timers` | Removes timers |
| `get_mode_mapping` | Gets mode names/numbers |
| `get_current_datetime` | Returns current date/time |

---

## Development

### Project Structure
```
Chat/
├── index.html              # Main HTML interface
├── Chat.js                 # Core application logic (DEPRECATED - logic moved to HTML)
├── chat.css                # Styling and layout
├── chat_utils.js           # Utilities and helpers
├── analytics.js            # Usage tracking and metrics
├── MAVLink/
│   ├── mavlink.js          # MAVLink protocol library
│   ├── mavlink_store.js    # Message storage and retrieval
│   ├── mavlink_helpers.js  # Queue management and health checks
│   └── local_modules/      # MAVLink message definitions
└── Readme.md               # This file
```

### Adding Custom Functions

1. Define function in OpenAI Assistant
2. Add handler in `handle_function_call()`:
```javascript
case "your_function_name":
    return your_function_handler(args);
```
3. Implement the handler function
4. Test thoroughly before deployment

---

## Best Practices

### Safety First
✅ Always confirm critical commands
✅ Monitor battery level during flight
✅ Ensure GPS lock before takeoff
✅ Keep manual override ready
✅ Test in simulator first

### Effective Communication
✅ Use clear, specific commands
✅ Confirm command execution
✅ Ask for status updates regularly
✅ Use wakeup timers for scheduled checks
✅ Review debug output for issues

### Performance
✅ Limit rapid command sequences
✅ Use quick commands for common tasks
✅ Clear old conversations periodically
✅ Monitor response times
✅ Check analytics for errors

---

## Support & Resources

- **ArduPilot Documentation**: https://ardupilot.org/copter/
- **MAVLink Protocol**: https://mavlink.io/en/
- **OpenAI API**: https://platform.openai.com/docs
- **GitHub Issues**: https://github.com/ArduPilot/WebTools/issues

---

## License

GPL v3 - See LICENSE file for details

---

## Version History

**v2.0** (Current)
- Added voice control features
- Implemented conversation persistence
- Enhanced safety features
- Added analytics dashboard
- Improved error handling
- Created modular architecture

**v1.0** (Initial Release)
- Basic chat interface
- MAVLink integration
- OpenAI Assistant API
- Wakeup timer system
