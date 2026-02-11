# SentinelAI API Usage Examples

Complete guide with code examples for integrating the SentinelAI API into your applications.

---

## Table of Contents
1. [Quick Start](#quick-start)
2. [Python Examples](#python-examples)
3. [JavaScript Examples](#javascript-examples)
4. [cURL Examples](#curl-examples)
5. [Integration Patterns](#integration-patterns)
6. [Error Handling](#error-handling)

---

## Quick Start

### Base URL
```
http://localhost:8000  # Development
https://api.sentinel-ai.example.com  # Production
```

### Authentication
Currently no authentication required (add in production).

---

## Python Examples

### Basic Assessment

```python
import requests

API_URL = "http://localhost:8000"

def assess_risk(
    model_confidence: float,
    visibility: float,
    weather: str,
    lighting: str,
    sensor_health: float,
    sensor_noise: float,
    scenario: str
) -> dict:
    """
    Submit a risk assessment request.
    
    Returns:
        dict: Assessment result with decision and risk breakdown
    """
    payload = {
        "modelConfidence": model_confidence,
        "visibility": visibility,
        "weather": weather,
        "lighting": lighting,
        "sensorHealth": sensor_health,
        "sensorNoise": sensor_noise,
        "scenario": scenario
    }
    
    response = requests.post(f"{API_URL}/api/assess", json=payload)
    response.raise_for_status()
    
    return response.json()

# Example usage
result = assess_risk(
    model_confidence=0.85,
    visibility=0.9,
    weather="clear",
    lighting="day",
    sensor_health=0.95,
    sensor_noise=0.1,
    scenario="pedestrian"
)

print(f"Decision: {result['decision']}")
print(f"Risk Level: {result['riskLevel']}")
print(f"Composite Risk: {result['compositeRisk']:.2%}")
print(f"Intervention Required: {result['interventionRequired']}")
```

### Batch Assessments

```python
def batch_assess(assessments: list) -> dict:
    """
    Submit multiple assessments at once.
    
    Args:
        assessments: List of assessment request dictionaries
    
    Returns:
        dict: Batch results with all assessments
    """
    response = requests.post(
        f"{API_URL}/api/batch-assess",
        json=assessments
    )
    response.raise_for_status()
    
    return response.json()

# Example: Test multiple scenarios
scenarios = [
    {
        "modelConfidence": 0.95,
        "visibility": 0.95,
        "weather": "clear",
        "lighting": "day",
        "sensorHealth": 0.98,
        "sensorNoise": 0.05,
        "scenario": "vehicle"
    },
    {
        "modelConfidence": 0.72,
        "visibility": 0.65,
        "weather": "rain",
        "lighting": "dusk",
        "sensorHealth": 0.85,
        "sensorNoise": 0.25,
        "scenario": "pedestrian"
    }
]

results = batch_assess(scenarios)
print(f"Processed {results['count']} assessments")

for i, result in enumerate(results['results']):
    print(f"\nScenario {i+1}:")
    print(f"  Decision: {result['decision']}")
    print(f"  Risk: {result['compositeRisk']:.2%}")
```

### Preset Scenarios

```python
def get_preset_scenarios() -> dict:
    """Retrieve preset test scenarios."""
    response = requests.get(f"{API_URL}/api/scenarios")
    response.raise_for_status()
    return response.json()

# Load and test a preset
scenarios = get_preset_scenarios()
optimal = scenarios["optimal"]

result = assess_risk(**optimal)
print(f"Optimal scenario result: {result['decision']}")
```

### Async Python (with httpx)

```python
import httpx
import asyncio

async def assess_risk_async(payload: dict) -> dict:
    """Async version of risk assessment."""
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{API_URL}/api/assess",
            json=payload
        )
        response.raise_for_status()
        return response.json()

async def main():
    payload = {
        "modelConfidence": 0.85,
        "visibility": 0.9,
        "weather": "clear",
        "lighting": "day",
        "sensorHealth": 0.95,
        "sensorNoise": 0.1,
        "scenario": "pedestrian"
    }
    
    result = await assess_risk_async(payload)
    print(result)

# Run
asyncio.run(main())
```

### Integration with Data Pipeline

```python
import pandas as pd

def process_sensor_data(df: pd.DataFrame) -> pd.DataFrame:
    """
    Process sensor data and add risk assessments.
    
    Args:
        df: DataFrame with sensor readings
    
    Returns:
        DataFrame with added risk assessment columns
    """
    results = []
    
    for _, row in df.iterrows():
        assessment = assess_risk(
            model_confidence=row['model_confidence'],
            visibility=row['visibility'],
            weather=row['weather'],
            lighting=row['lighting'],
            sensor_health=row['sensor_health'],
            sensor_noise=row['sensor_noise'],
            scenario=row['scenario']
        )
        results.append(assessment)
    
    # Add assessment results to DataFrame
    df['decision'] = [r['decision'] for r in results]
    df['risk_level'] = [r['riskLevel'] for r in results]
    df['composite_risk'] = [r['compositeRisk'] for r in results]
    df['intervention_required'] = [r['interventionRequired'] for r in results]
    
    return df

# Example usage
sensor_data = pd.DataFrame({
    'timestamp': ['2026-02-11 10:00:00', '2026-02-11 10:01:00'],
    'model_confidence': [0.95, 0.75],
    'visibility': [0.95, 0.70],
    'weather': ['clear', 'rain'],
    'lighting': ['day', 'day'],
    'sensor_health': [0.98, 0.85],
    'sensor_noise': [0.05, 0.20],
    'scenario': ['vehicle', 'pedestrian']
})

enriched_data = process_sensor_data(sensor_data)
print(enriched_data[['timestamp', 'decision', 'composite_risk']])
```

---

## JavaScript Examples

### Fetch API (Browser)

```javascript
async function assessRisk(params) {
  const API_URL = 'http://localhost:8000';
  
  const response = await fetch(`${API_URL}/api/assess`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      modelConfidence: params.modelConfidence,
      visibility: params.visibility,
      weather: params.weather,
      lighting: params.lighting,
      sensorHealth: params.sensorHealth,
      sensorNoise: params.sensorNoise,
      scenario: params.scenario
    })
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return await response.json();
}

// Usage
assessRisk({
  modelConfidence: 0.85,
  visibility: 0.9,
  weather: 'clear',
  lighting: 'day',
  sensorHealth: 0.95,
  sensorNoise: 0.1,
  scenario: 'pedestrian'
}).then(result => {
  console.log('Decision:', result.decision);
  console.log('Risk Level:', result.riskLevel);
  console.log('Composite Risk:', `${(result.compositeRisk * 100).toFixed(1)}%`);
});
```

### Axios (Node.js)

```javascript
const axios = require('axios');

const API_URL = 'http://localhost:8000';

async function assessRisk(params) {
  try {
    const response = await axios.post(`${API_URL}/api/assess`, params);
    return response.data;
  } catch (error) {
    console.error('Assessment failed:', error.message);
    throw error;
  }
}

// Usage
const params = {
  modelConfidence: 0.85,
  visibility: 0.9,
  weather: 'clear',
  lighting: 'day',
  sensorHealth: 0.95,
  sensorNoise: 0.1,
  scenario: 'pedestrian'
};

assessRisk(params)
  .then(result => {
    console.log('Assessment Result:', result);
  })
  .catch(error => {
    console.error('Error:', error);
  });
```

### React Integration

```javascript
import { useState, useEffect } from 'react';

function SentinelAssessment() {
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const runAssessment = async (params) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('http://localhost:8000/api/assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      
      if (!response.ok) throw new Error('Assessment failed');
      
      const data = await response.json();
      setAssessment(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    // Run assessment when component mounts
    runAssessment({
      modelConfidence: 0.85,
      visibility: 0.9,
      weather: 'clear',
      lighting: 'day',
      sensorHealth: 0.95,
      sensorNoise: 0.1,
      scenario: 'pedestrian'
    });
  }, []);
  
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!assessment) return <div>No assessment yet</div>;
  
  return (
    <div>
      <h2>Risk Assessment</h2>
      <p>Decision: {assessment.decision}</p>
      <p>Risk Level: {assessment.riskLevel}</p>
      <p>Composite Risk: {(assessment.compositeRisk * 100).toFixed(1)}%</p>
    </div>
  );
}
```

### WebSocket Integration (Real-time)

```javascript
// Server-side (if implementing WebSocket support)
const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 8080 });

wss.on('connection', (ws) => {
  ws.on('message', async (message) => {
    const params = JSON.parse(message);
    
    // Call SentinelAI API
    const response = await fetch('http://localhost:8000/api/assess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });
    
    const result = await response.json();
    
    // Send result back to client
    ws.send(JSON.stringify(result));
  });
});

// Client-side
const ws = new WebSocket('ws://localhost:8080');

ws.onopen = () => {
  ws.send(JSON.stringify({
    modelConfidence: 0.85,
    visibility: 0.9,
    weather: 'clear',
    lighting: 'day',
    sensorHealth: 0.95,
    sensorNoise: 0.1,
    scenario: 'pedestrian'
  }));
};

ws.onmessage = (event) => {
  const result = JSON.parse(event.data);
  console.log('Real-time assessment:', result);
};
```

---

## cURL Examples

### Basic Assessment

```bash
curl -X POST http://localhost:8000/api/assess \
  -H "Content-Type: application/json" \
  -d '{
    "modelConfidence": 0.85,
    "visibility": 0.9,
    "weather": "clear",
    "lighting": "day",
    "sensorHealth": 0.95,
    "sensorNoise": 0.1,
    "scenario": "pedestrian"
  }'
```

### Batch Assessment

```bash
curl -X POST http://localhost:8000/api/batch-assess \
  -H "Content-Type: application/json" \
  -d '[
    {
      "modelConfidence": 0.95,
      "visibility": 0.95,
      "weather": "clear",
      "lighting": "day",
      "sensorHealth": 0.98,
      "sensorNoise": 0.05,
      "scenario": "vehicle"
    },
    {
      "modelConfidence": 0.72,
      "visibility": 0.65,
      "weather": "rain",
      "lighting": "dusk",
      "sensorHealth": 0.85,
      "sensorNoise": 0.25,
      "scenario": "pedestrian"
    }
  ]'
```

### Get Preset Scenarios

```bash
curl http://localhost:8000/api/scenarios
```

### Health Check

```bash
curl http://localhost:8000/health
```

---

## Integration Patterns

### Autonomous Vehicle Integration

```python
class AutonomousVehicle:
    def __init__(self, sentinel_api_url):
        self.api_url = sentinel_api_url
        self.sensor_data = {}
        self.ai_model = None
    
    def get_sensor_readings(self):
        """Collect real-time sensor data."""
        return {
            'visibility': self.lidar.get_visibility(),
            'sensor_health': self.diagnostics.get_health(),
            'sensor_noise': self.diagnostics.get_noise_level(),
            'weather': self.weather_sensor.get_conditions(),
            'lighting': self.light_sensor.get_level()
        }
    
    def get_ai_prediction(self, camera_frame):
        """Run AI model on camera input."""
        prediction = self.ai_model.predict(camera_frame)
        return {
            'scenario': prediction.object_type,
            'confidence': prediction.confidence
        }
    
    def should_proceed(self, camera_frame):
        """
        Main decision function - check with SentinelAI before acting.
        
        Returns:
            tuple: (should_proceed: bool, assessment: dict)
        """
        # Get AI prediction
        ai_result = self.get_ai_prediction(camera_frame)
        
        # Get sensor data
        sensor_data = self.get_sensor_readings()
        
        # Combine for risk assessment
        assessment_params = {
            'modelConfidence': ai_result['confidence'],
            'scenario': ai_result['scenario'],
            **sensor_data
        }
        
        # Call SentinelAI
        assessment = assess_risk(**assessment_params)
        
        # Determine if we should proceed
        should_proceed = assessment['decision'] in ['PROCEED', 'PROCEED_WITH_CAUTION']
        
        # If intervention required, alert human operator
        if assessment['interventionRequired']:
            self.alert_operator(assessment)
        
        return should_proceed, assessment
    
    def alert_operator(self, assessment):
        """Alert human operator of required intervention."""
        print(f"⚠️ INTERVENTION REQUIRED")
        print(f"Decision: {assessment['decision']}")
        print(f"Risk Level: {assessment['riskLevel']}")
        print(f"Composite Risk: {assessment['compositeRisk']:.2%}")

# Usage
vehicle = AutonomousVehicle('http://localhost:8000')

# Main driving loop
while vehicle.is_running():
    frame = vehicle.camera.capture()
    should_proceed, assessment = vehicle.should_proceed(frame)
    
    if should_proceed:
        vehicle.execute_planned_action()
    else:
        vehicle.request_human_control()
        vehicle.log_event(assessment)
```

### Medical AI Integration

```python
class MedicalDiagnosisSystem:
    def __init__(self):
        self.sentinel_api = "http://localhost:8000"
    
    def analyze_medical_image(self, image_path):
        """Analyze medical image and assess confidence."""
        # Run diagnostic AI model
        diagnosis = self.ai_model.predict(image_path)
        
        # Assess risk with SentinelAI
        assessment = assess_risk(
            model_confidence=diagnosis.confidence,
            visibility=self.get_image_quality(image_path),
            weather="clear",  # Not applicable
            lighting="day",   # Not applicable
            sensor_health=self.get_equipment_status(),
            sensor_noise=self.get_signal_quality(),
            scenario=diagnosis.condition_type
        )
        
        if assessment['interventionRequired']:
            return {
                'diagnosis': diagnosis.condition,
                'confidence': diagnosis.confidence,
                'recommendation': 'PHYSICIAN_REVIEW_REQUIRED',
                'risk_assessment': assessment
            }
        else:
            return {
                'diagnosis': diagnosis.condition,
                'confidence': diagnosis.confidence,
                'recommendation': 'AI_CONFIDENCE_ACCEPTABLE',
                'risk_assessment': assessment
            }
```

---

## Error Handling

### Python Error Handling

```python
from requests.exceptions import RequestException, Timeout

def safe_assess_risk(params: dict, timeout: int = 10) -> dict:
    """
    Assess risk with comprehensive error handling.
    
    Args:
        params: Assessment parameters
        timeout: Request timeout in seconds
    
    Returns:
        dict: Assessment result or error information
    """
    try:
        response = requests.post(
            f"{API_URL}/api/assess",
            json=params,
            timeout=timeout
        )
        response.raise_for_status()
        return {
            'success': True,
            'data': response.json()
        }
        
    except Timeout:
        return {
            'success': False,
            'error': 'Request timeout',
            'fallback': 'HUMAN_REVIEW'
        }
        
    except RequestException as e:
        return {
            'success': False,
            'error': str(e),
            'fallback': 'BLOCK'  # Fail-safe: block on error
        }
        
    except ValueError as e:
        return {
            'success': False,
            'error': f'Invalid response: {str(e)}',
            'fallback': 'BLOCK'
        }

# Usage with fallback
result = safe_assess_risk({
    'modelConfidence': 0.85,
    'visibility': 0.9,
    'weather': 'clear',
    'lighting': 'day',
    'sensorHealth': 0.95,
    'sensorNoise': 0.1,
    'scenario': 'pedestrian'
})

if result['success']:
    decision = result['data']['decision']
else:
    print(f"Error: {result['error']}")
    decision = result['fallback']  # Use fallback decision
```

### JavaScript Error Handling

```javascript
async function safeAssessRisk(params) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout
    
    const response = await fetch('http://localhost:8000/api/assess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return { success: true, data };
    
  } catch (error) {
    if (error.name === 'AbortError') {
      return { success: false, error: 'Request timeout', fallback: 'HUMAN_REVIEW' };
    }
    return { success: false, error: error.message, fallback: 'BLOCK' };
  }
}

// Usage
const result = await safeAssessRisk({
  modelConfidence: 0.85,
  visibility: 0.9,
  weather: 'clear',
  lighting: 'day',
  sensorHealth: 0.95,
  sensorNoise: 0.1,
  scenario: 'pedestrian'
});

if (result.success) {
  console.log('Decision:', result.data.decision);
} else {
  console.error('Error:', result.error);
  console.log('Fallback decision:', result.fallback);
}
```

---

## Rate Limiting & Retry Logic

```python
import time
from functools import wraps

def retry_with_backoff(max_retries=3, base_delay=1):
    """Decorator for retrying failed requests with exponential backoff."""
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(max_retries):
                try:
                    return func(*args, **kwargs)
                except Exception as e:
                    if attempt == max_retries - 1:
                        raise
                    
                    delay = base_delay * (2 ** attempt)
                    print(f"Attempt {attempt + 1} failed: {e}")
                    print(f"Retrying in {delay}s...")
                    time.sleep(delay)
        return wrapper
    return decorator

@retry_with_backoff(max_retries=3, base_delay=1)
def assess_risk_with_retry(params):
    """Assess risk with automatic retry on failure."""
    response = requests.post(f"{API_URL}/api/assess", json=params)
    response.raise_for_status()
    return response.json()
```

---

**Document Version:** 1.0  
**Last Updated:** February 11, 2026  
**API Version:** 1.0.0
