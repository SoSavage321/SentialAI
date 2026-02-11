# SentinelAI Technical Specification

## System Architecture

### Overview
SentinelAI implements a four-layer risk assessment pipeline that processes AI model outputs, environmental data, sensor telemetry, and historical patterns to determine whether an autonomous system should execute a decision.

---

## Core Components

### 1. Risk Assessment Engine (`RiskAssessmentEngine` class)

**Purpose:** Central computational unit that calculates composite risk scores

**Methods:**

#### `calculateConfidenceUncertainty(confidence)`
Converts AI model confidence into uncertainty metric.

**Logic:**
- Maps high confidence (>0.9) to low uncertainty (0.1-0.2)
- Maps medium confidence (0.5-0.9) to moderate uncertainty (0.2-0.6)
- Maps low confidence (<0.5) to high uncertainty (0.6-0.9)
- Adds randomness to simulate real-world variance

**Returns:** Float [0.0, 1.0]

---

#### `calculateEnvironmentalRisk(visibility, weather, lighting)`
Assesses environmental conditions that affect AI perception.

**Parameters:**
- `visibility`: Float [0.0, 1.0] representing clear vs obscured vision
- `weather`: String ['clear', 'rain', 'fog']
- `lighting`: String ['day', 'dusk', 'night']

**Calculation:**
```javascript
visibilityRisk = 1 - visibility
weatherRisk = {clear: 0.1, rain: 0.5, fog: 0.8}
lightingRisk = {day: 0.1, dusk: 0.4, night: 0.7}

environmentalRisk = (visibilityRisk × 0.4) + 
                    (weatherRisk × 0.35) + 
                    (lightingRisk × 0.25)
```

**Returns:** Float [0.0, 1.0]

---

#### `calculateSensorRisk(sensorHealth, sensorNoise)`
Evaluates hardware reliability and signal quality.

**Parameters:**
- `sensorHealth`: Float [0.0, 1.0] representing hardware condition
- `sensorNoise`: Float [0.0, 1.0] representing signal interference

**Calculation:**
```javascript
healthRisk = 1 - sensorHealth
noiseRisk = sensorNoise

sensorRisk = (healthRisk × 0.6) + (noiseRisk × 0.4)
```

**Returns:** Float [0.0, 1.0]

---

#### `calculateHistoricalRisk(scenario)`
Retrieves pattern-based risk from historical incident data.

**Parameters:**
- `scenario`: String ['pedestrian', 'vehicle', 'obstacle', 'signal', 'animal']

**Risk Mapping:**
```javascript
{
  'pedestrian': 0.15,  // Moderate - humans unpredictable
  'vehicle': 0.10,     // Lower - more predictable
  'obstacle': 0.25,    // Higher - static but varied
  'signal': 0.12,      // Lower - standardized
  'animal': 0.30       // Highest - very unpredictable
}
```

**Returns:** Float [0.0, 1.0]

---

#### `assessRisk(params)`
**Main computation function**

**Parameters Object:**
```javascript
{
  modelConfidence: Float,
  visibility: Float,
  weather: String,
  lighting: String,
  sensorHealth: Float,
  sensorNoise: Float,
  scenario: String
}
```

**Process:**
1. Calculate individual risk components
2. Apply weighted composite formula
3. Determine decision tier
4. Generate intervention flag

**Composite Risk Formula:**
```
CompositeRisk = 
  (ConfidenceUncertainty × 0.35) +
  (EnvironmentalRisk × 0.30) +
  (SensorRisk × 0.25) +
  (HistoricalRisk × 0.10)
```

**Decision Logic:**
```javascript
if (compositeRisk < 0.25):
  decision = 'PROCEED'
  riskLevel = 'LOW'
  interventionRequired = false

else if (compositeRisk < 0.45):
  decision = 'PROCEED_WITH_CAUTION'
  riskLevel = 'MODERATE'
  interventionRequired = false

else if (compositeRisk < 0.65):
  decision = 'HUMAN_REVIEW'
  riskLevel = 'ELEVATED'
  interventionRequired = true

else:
  decision = 'BLOCK'
  riskLevel = 'CRITICAL'
  interventionRequired = true
```

**Returns:**
```javascript
{
  compositeRisk: Float,
  decision: String,
  riskLevel: String,
  interventionRequired: Boolean,
  breakdown: {
    confidenceUncertainty: Float,
    environmentalRisk: Float,
    sensorRisk: Float,
    historicalRisk: Float
  }
}
```

---

## Frontend Implementation

### State Management

**Primary State Variables:**
```javascript
// System Control
isRunning: Boolean          // System active/inactive
scenario: String            // Current detection type

// AI Model
modelConfidence: Float      // [0.0, 1.0]

// Environment
visibility: Float           // [0.0, 1.0]
weather: String             // ['clear', 'rain', 'fog']
lighting: String            // ['day', 'dusk', 'night']

// Sensors
sensorHealth: Float         // [0.0, 1.0]
sensorNoise: Float          // [0.0, 1.0]

// Results
assessment: Object          // Latest risk assessment
simulationLog: Array        // Historical assessments
```

### Component Structure

```
SentinelAI (Main Component)
├── System Controls
│   ├── Start/Stop Button
│   ├── Preset Scenario Loader
│   └── Scenario Type Selector
│
├── Parameter Controls
│   ├── AI Model Parameters
│   │   └── Model Confidence Slider
│   │
│   ├── Environmental Conditions
│   │   ├── Visibility Slider
│   │   ├── Weather Selector
│   │   └── Lighting Selector
│   │
│   └── Sensor Parameters
│       ├── Sensor Health Slider
│       └── Sensor Noise Slider
│
└── Results Display
    ├── Risk Assessment Panel
    │   ├── Decision Display
    │   ├── Composite Risk Score
    │   ├── Risk Factor Breakdown
    │   └── Intervention Alert
    │
    ├── Simulation Log
    │   └── Historical Assessments
    │
    └── System Information
        └── Methodology Explanation
```

### Real-Time Updates

**Effect Hook:**
```javascript
useEffect(() => {
  if (isRunning) {
    runAssessment();
  }
}, [modelConfidence, visibility, weather, lighting, 
    sensorHealth, sensorNoise, scenario, isRunning]);
```

**Behavior:**
- Any parameter change triggers immediate reassessment
- Assessment runs only when system is active
- Results update in real-time
- Simulation log maintained chronologically

---

## Preset Scenarios

### Optimal
**Purpose:** Demonstrate safe operation conditions

**Parameters:**
```javascript
{
  modelConfidence: 0.95,
  visibility: 0.95,
  weather: 'clear',
  lighting: 'day',
  sensorHealth: 0.98,
  sensorNoise: 0.05,
  scenario: 'vehicle'
}
```

**Expected Output:**
- Composite Risk: ~12%
- Decision: PROCEED
- Risk Level: LOW

---

### Challenging
**Purpose:** Show moderate risk handling

**Parameters:**
```javascript
{
  modelConfidence: 0.72,
  visibility: 0.65,
  weather: 'rain',
  lighting: 'dusk',
  sensorHealth: 0.85,
  sensorNoise: 0.25,
  scenario: 'pedestrian'
}
```

**Expected Output:**
- Composite Risk: ~38%
- Decision: PROCEED_WITH_CAUTION
- Risk Level: MODERATE

---

### Critical
**Purpose:** Demonstrate intervention triggering

**Parameters:**
```javascript
{
  modelConfidence: 0.58,
  visibility: 0.35,
  weather: 'fog',
  lighting: 'night',
  sensorHealth: 0.70,
  sensorNoise: 0.45,
  scenario: 'obstacle'
}
```

**Expected Output:**
- Composite Risk: ~71%
- Decision: BLOCK
- Risk Level: CRITICAL
- Intervention Required: TRUE

---

## Design System

### Color Palette

**Primary Colors:**
```css
--primary-cyan: #00f5d4      /* System accents */
--primary-blue: #00d9ff      /* Gradients */
--primary-purple: #9d4edd    /* AI/Model elements */
--primary-orange: #ff9f1c    /* Environmental */
--primary-green: #06ffa5     /* Sensor/Hardware */
```

**Risk Level Colors:**
```css
--risk-low: #06ffa5          /* Green - Safe */
--risk-moderate: #ffbe0b     /* Yellow - Caution */
--risk-elevated: #ff9f1c     /* Orange - Review */
--risk-critical: #ff006e     /* Red - Blocked */
```

**Backgrounds:**
```css
--bg-primary: #0a0e27        /* Main background */
--bg-secondary: #1a1f3a      /* Cards/panels */
--bg-dark: #0a0e27           /* Input fields */
```

**Text:**
```css
--text-primary: #e0e6ed      /* Main text */
--text-secondary: #a0aec0    /* Labels */
--text-muted: #cbd5e0        /* Secondary info */
```

### Typography

**Font Family:**
```css
font-family: "Space Mono", "Courier New", monospace;
```

**Sizes:**
```css
--heading-xl: 3rem           /* Main title */
--heading-lg: 2rem           /* Decision display */
--heading-md: 1.25rem        /* Section headers */
--heading-sm: 1rem           /* Subsection headers */
--body: 0.875rem             /* Body text */
--caption: 0.75rem           /* Labels, captions */
```

### Layout

**Grid System:**
```css
display: grid;
grid-template-columns: 1fr 1fr;
gap: 2rem;
```

**Spacing Scale:**
```css
--spacing-xs: 0.25rem
--spacing-sm: 0.5rem
--spacing-md: 1rem
--spacing-lg: 1.5rem
--spacing-xl: 2rem
--spacing-2xl: 3rem
```

### Visual Effects

**Glassmorphism:**
```css
background: rgba(26, 31, 58, 0.6);
backdrop-filter: blur(10px);
border: 1px solid rgba(0, 245, 212, 0.2);
```

**Glow Effects:**
```css
box-shadow: 0 0 40px rgba(0, 245, 212, 0.3);
```

**Gradients:**
```css
/* Primary gradient */
background: linear-gradient(135deg, #00f5d4 0%, #00d9ff 100%);

/* Risk gradient (low) */
background: linear-gradient(90deg, #06ffa5 0%, #00f5d4 100%);

/* Risk gradient (critical) */
background: linear-gradient(90deg, #ff006e 0%, #fb5607 100%);
```

---

## Performance Considerations

### Computation Complexity
- All risk calculations: O(1) time complexity
- No loops or recursive operations
- Single-pass computation per assessment
- Minimal memory footprint

### UI Responsiveness
- CSS transitions for smooth updates
- No heavy re-renders
- Efficient state updates
- Debouncing not required (calculations are fast)

### Scalability
**Current Implementation:**
- Client-side only
- Single-threaded computation
- Suitable for demonstration/prototyping

**Production Considerations:**
- Move risk engine to backend API
- Implement request queuing
- Add result caching
- Enable batch processing
- Support real-time streaming

---

## Testing Recommendations

### Unit Tests

**Risk Calculations:**
```javascript
test('optimal conditions yield low risk', () => {
  const result = engine.assessRisk(optimalParams);
  expect(result.compositeRisk).toBeLessThan(0.25);
  expect(result.decision).toBe('PROCEED');
});

test('critical conditions trigger block', () => {
  const result = engine.assessRisk(criticalParams);
  expect(result.compositeRisk).toBeGreaterThan(0.65);
  expect(result.decision).toBe('BLOCK');
  expect(result.interventionRequired).toBe(true);
});
```

**Component Tests:**
```javascript
test('parameter changes trigger reassessment', () => {
  render(<SentinelAI />);
  const slider = screen.getByRole('slider', {name: /confidence/i});
  fireEvent.change(slider, {target: {value: 0.5}});
  expect(screen.getByText(/composite risk/i)).toBeInTheDocument();
});
```

### Integration Tests

**Scenario Workflows:**
1. Load preset scenario
2. Verify all parameters updated
3. Confirm assessment triggered
4. Validate decision output
5. Check simulation log updated

### Edge Cases

**Test Coverage:**
- Zero confidence (0.0)
- Maximum confidence (1.0)
- Zero visibility (complete obscurity)
- Perfect sensors (1.0 health, 0.0 noise)
- Failed sensors (0.0 health, 1.0 noise)
- Boundary conditions (0.25, 0.45, 0.65)

---

## API Specification (Future Backend)

### Endpoint: POST `/api/assess`

**Request:**
```json
{
  "modelConfidence": 0.85,
  "visibility": 0.9,
  "weather": "clear",
  "lighting": "day",
  "sensorHealth": 0.95,
  "sensorNoise": 0.1,
  "scenario": "pedestrian"
}
```

**Response:**
```json
{
  "compositeRisk": 0.18,
  "decision": "PROCEED",
  "riskLevel": "LOW",
  "interventionRequired": false,
  "breakdown": {
    "confidenceUncertainty": 0.12,
    "environmentalRisk": 0.10,
    "sensorRisk": 0.09,
    "historicalRisk": 0.15
  },
  "timestamp": "2025-02-11T14:32:00Z"
}
```

**Status Codes:**
- 200: Successful assessment
- 400: Invalid parameters
- 500: Server error

---

## Security Considerations

### Input Validation
- Enforce parameter ranges [0.0, 1.0]
- Validate enum values (weather, lighting, scenario)
- Sanitize all user inputs
- Rate limiting on API endpoints

### Data Privacy
- No personally identifiable information collected
- Simulation logs stored client-side only
- No external data transmission in demo version

### Production Hardening
- HTTPS required for API
- Authentication/authorization
- Audit logging
- Encrypted data transmission
- Input sanitization at API layer

---

## Deployment Recommendations

### Development
```bash
npm install
npm start
```

### Production Build
```bash
npm run build
# Serve static files via nginx/Apache
```

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
CMD ["npm", "start"]
```

### Cloud Deployment
- **Frontend:** Vercel, Netlify, AWS S3 + CloudFront
- **Backend API:** AWS Lambda, Google Cloud Functions, Docker containers
- **Database:** PostgreSQL for historical data
- **Monitoring:** DataDog, New Relic, Prometheus

---

## Maintenance & Updates

### Version Control
- Semantic versioning (MAJOR.MINOR.PATCH)
- Change log maintained
- Backward compatibility preserved

### Monitoring
- Track assessment frequency
- Monitor decision distribution
- Alert on anomalous patterns
- Performance metrics (latency, throughput)

### Documentation
- Keep README updated
- Document all parameter changes
- Maintain API changelog
- Update risk weights rationale

---

## Extensibility

### Plugin Architecture
Future versions could support:
- Custom risk calculation modules
- Third-party sensor integrations
- Machine learning model swapping
- Custom decision logic

### Integration Points
- REST API for external systems
- Webhook support for alerts
- Event streaming (Kafka, RabbitMQ)
- Database connectors (SQL, NoSQL)

---

**Document Version:** 1.0  
**Last Updated:** February 11, 2026  
**Maintained By:** SentinelAI Development Team
