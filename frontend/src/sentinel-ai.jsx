import React, { useState, useEffect, useRef } from 'react';
import { AlertTriangle, CheckCircle, XCircle, Activity, Eye, Cpu, Shield, Zap, Radio } from 'lucide-react';

// ========== BACKEND LOGIC: RISK ASSESSMENT ENGINE ==========

class RiskAssessmentEngine {
  constructor() {
    this.weights = {
      confidence: 0.35,
      environmental: 0.30,
      sensor: 0.25,
      historical: 0.10
    };
  }

  // Calculate model confidence uncertainty
  calculateConfidenceUncertainty(confidence) {
    // High confidence (>0.9) = low uncertainty
    // Mid confidence (0.5-0.9) = moderate uncertainty
    // Low confidence (<0.5) = high uncertainty
    if (confidence > 0.9) return 0.1 + (Math.random() * 0.1);
    if (confidence > 0.7) return 0.2 + (Math.random() * 0.2);
    if (confidence > 0.5) return 0.4 + (Math.random() * 0.2);
    return 0.6 + (Math.random() * 0.3);
  }

  // Calculate environmental risk
  calculateEnvironmentalRisk(visibility, weather, lighting) {
    const visibilityRisk = 1 - visibility;
    const weatherRisk = weather === 'clear' ? 0.1 : weather === 'rain' ? 0.5 : 0.8;
    const lightingRisk = lighting === 'day' ? 0.1 : lighting === 'dusk' ? 0.4 : 0.7;
    
    return (visibilityRisk * 0.4 + weatherRisk * 0.35 + lightingRisk * 0.25);
  }

  // Calculate sensor reliability risk
  calculateSensorRisk(sensorHealth, sensorNoise) {
    const healthRisk = 1 - sensorHealth;
    const noiseRisk = sensorNoise;
    return (healthRisk * 0.6 + noiseRisk * 0.4);
  }

  // Generate historical pattern risk
  calculateHistoricalRisk(scenario) {
    // Simulate historical data patterns
    const patterns = {
      'pedestrian': 0.15,
      'vehicle': 0.10,
      'obstacle': 0.25,
      'signal': 0.12,
      'animal': 0.30
    };
    return patterns[scenario] || 0.15;
  }

  // MAIN RISK CALCULATION
  assessRisk(params) {
    const {
      modelConfidence,
      visibility,
      weather,
      lighting,
      sensorHealth,
      sensorNoise,
      scenario
    } = params;

    // Calculate individual risk components
    const confidenceUncertainty = this.calculateConfidenceUncertainty(modelConfidence);
    const environmentalRisk = this.calculateEnvironmentalRisk(visibility, weather, lighting);
    const sensorRisk = this.calculateSensorRisk(sensorHealth, sensorNoise);
    const historicalRisk = this.calculateHistoricalRisk(scenario);

    // Weighted composite risk score
    const compositeRisk = 
      (confidenceUncertainty * this.weights.confidence) +
      (environmentalRisk * this.weights.environmental) +
      (sensorRisk * this.weights.sensor) +
      (historicalRisk * this.weights.historical);

    // Decision logic with multi-tier thresholds
    let decision, riskLevel, interventionRequired;
    
    if (compositeRisk < 0.25) {
      decision = 'PROCEED';
      riskLevel = 'LOW';
      interventionRequired = false;
    } else if (compositeRisk < 0.45) {
      decision = 'PROCEED_WITH_CAUTION';
      riskLevel = 'MODERATE';
      interventionRequired = false;
    } else if (compositeRisk < 0.65) {
      decision = 'HUMAN_REVIEW';
      riskLevel = 'ELEVATED';
      interventionRequired = true;
    } else {
      decision = 'BLOCK';
      riskLevel = 'CRITICAL';
      interventionRequired = true;
    }

    return {
      compositeRisk: Math.min(compositeRisk, 1.0),
      decision,
      riskLevel,
      interventionRequired,
      breakdown: {
        confidenceUncertainty,
        environmentalRisk,
        sensorRisk,
        historicalRisk
      }
    };
  }
}

// ========== REACT COMPONENT ==========

export default function SentinelAI() {
  const riskEngine = useRef(new RiskAssessmentEngine()).current;
  
  // Simulation state
  const [isRunning, setIsRunning] = useState(false);
  const [scenario, setScenario] = useState('pedestrian');
  
  // AI Model Parameters
  const [modelConfidence, setModelConfidence] = useState(0.85);
  
  // Environmental Conditions
  const [visibility, setVisibility] = useState(0.9);
  const [weather, setWeather] = useState('clear');
  const [lighting, setLighting] = useState('day');
  
  // Sensor Parameters
  const [sensorHealth, setSensorHealth] = useState(0.95);
  const [sensorNoise, setSensorNoise] = useState(0.1);
  
  // Results
  const [assessment, setAssessment] = useState(null);
  const [simulationLog, setSimulationLog] = useState([]);

  // Run risk assessment
  const runAssessment = () => {
    const result = riskEngine.assessRisk({
      modelConfidence,
      visibility,
      weather,
      lighting,
      sensorHealth,
      sensorNoise,
      scenario
    });
    
    setAssessment(result);
    
    // Add to simulation log
    const logEntry = {
      timestamp: new Date().toLocaleTimeString(),
      scenario,
      decision: result.decision,
      riskLevel: result.riskLevel,
      compositeRisk: result.compositeRisk
    };
    setSimulationLog(prev => [logEntry, ...prev.slice(0, 9)]);
  };

  // Auto-run on parameter changes
  useEffect(() => {
    if (isRunning) {
      runAssessment();
    }
  }, [modelConfidence, visibility, weather, lighting, sensorHealth, sensorNoise, scenario, isRunning]);

  // Preset scenarios
  const loadScenario = (preset) => {
    const scenarios = {
      optimal: {
        modelConfidence: 0.95,
        visibility: 0.95,
        weather: 'clear',
        lighting: 'day',
        sensorHealth: 0.98,
        sensorNoise: 0.05,
        scenario: 'vehicle'
      },
      challenging: {
        modelConfidence: 0.72,
        visibility: 0.65,
        weather: 'rain',
        lighting: 'dusk',
        sensorHealth: 0.85,
        sensorNoise: 0.25,
        scenario: 'pedestrian'
      },
      critical: {
        modelConfidence: 0.58,
        visibility: 0.35,
        weather: 'fog',
        lighting: 'night',
        sensorHealth: 0.70,
        sensorNoise: 0.45,
        scenario: 'obstacle'
      }
    };
    
    const preset_data = scenarios[preset];
    setModelConfidence(preset_data.modelConfidence);
    setVisibility(preset_data.visibility);
    setWeather(preset_data.weather);
    setLighting(preset_data.lighting);
    setSensorHealth(preset_data.sensorHealth);
    setSensorNoise(preset_data.sensorNoise);
    setScenario(preset_data.scenario);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0e27 0%, #1a1f3a 100%)',
      fontFamily: '"Space Mono", "Courier New", monospace',
      color: '#e0e6ed',
      padding: '2rem'
    }}>
      {/* Header */}
      <header style={{
        textAlign: 'center',
        marginBottom: '3rem',
        position: 'relative'
      }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '1rem',
          marginBottom: '0.5rem'
        }}>
          <Shield size={48} color="#00f5d4" strokeWidth={1.5} />
          <h1 style={{
            fontSize: '3rem',
            fontWeight: '700',
            margin: 0,
            background: 'linear-gradient(135deg, #00f5d4 0%, #00d9ff 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em'
          }}>
            SENTINEL<span style={{ color: '#9d4edd' }}>AI</span>
          </h1>
        </div>
        <p style={{
          fontSize: '1rem',
          color: '#a0aec0',
          fontWeight: '400',
          letterSpacing: '0.1em',
          textTransform: 'uppercase'
        }}>
          Predictive Risk Intelligence for Autonomous Systems
        </p>
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '600px',
          height: '600px',
          background: 'radial-gradient(circle, rgba(0,245,212,0.1) 0%, rgba(0,245,212,0) 70%)',
          pointerEvents: 'none',
          zIndex: 0
        }} />
      </header>

      {/* Main Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '2rem',
        maxWidth: '1600px',
        margin: '0 auto',
        position: 'relative',
        zIndex: 1
      }}>
        {/* Left Column: Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* System Controls */}
          <div style={{
            background: 'rgba(26, 31, 58, 0.6)',
            border: '1px solid rgba(0, 245, 212, 0.2)',
            borderRadius: '12px',
            padding: '1.5rem',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.5rem'
            }}>
              <h2 style={{
                fontSize: '1.25rem',
                fontWeight: '600',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <Cpu size={20} color="#00f5d4" />
                System Controls
              </h2>
              <button
                onClick={() => setIsRunning(!isRunning)}
                style={{
                  padding: '0.5rem 1.5rem',
                  background: isRunning ? 'linear-gradient(135deg, #ff006e 0%, #fb5607 100%)' : 'linear-gradient(135deg, #00f5d4 0%, #00d9ff 100%)',
                  border: 'none',
                  borderRadius: '6px',
                  color: '#0a0e27',
                  fontWeight: '700',
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  letterSpacing: '0.05em',
                  transition: 'transform 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
                onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
              >
                {isRunning ? <><XCircle size={16} /> STOP</> : <><Zap size={16} /> START</>}
              </button>
            </div>

            {/* Preset Scenarios */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{
                display: 'block',
                fontSize: '0.75rem',
                fontWeight: '600',
                color: '#00f5d4',
                marginBottom: '0.75rem',
                letterSpacing: '0.1em',
                textTransform: 'uppercase'
              }}>
                Load Preset Scenario
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {['optimal', 'challenging', 'critical'].map(preset => (
                  <button
                    key={preset}
                    onClick={() => loadScenario(preset)}
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      background: 'rgba(0, 245, 212, 0.1)',
                      border: '1px solid rgba(0, 245, 212, 0.3)',
                      borderRadius: '6px',
                      color: '#e0e6ed',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      fontWeight: '600',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = 'rgba(0, 245, 212, 0.2)';
                      e.target.style.borderColor = 'rgba(0, 245, 212, 0.5)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = 'rgba(0, 245, 212, 0.1)';
                      e.target.style.borderColor = 'rgba(0, 245, 212, 0.3)';
                    }}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Scenario Type */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '0.75rem',
                fontWeight: '600',
                color: '#00f5d4',
                marginBottom: '0.5rem',
                letterSpacing: '0.1em',
                textTransform: 'uppercase'
              }}>
                Detection Scenario
              </label>
              <select
                value={scenario}
                onChange={(e) => setScenario(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  background: 'rgba(10, 14, 39, 0.8)',
                  border: '1px solid rgba(0, 245, 212, 0.3)',
                  borderRadius: '6px',
                  color: '#e0e6ed',
                  fontFamily: 'inherit',
                  fontSize: '0.875rem',
                  cursor: 'pointer'
                }}
              >
                <option value="pedestrian">Pedestrian Detection</option>
                <option value="vehicle">Vehicle Detection</option>
                <option value="obstacle">Obstacle Detection</option>
                <option value="signal">Traffic Signal Recognition</option>
                <option value="animal">Animal Detection</option>
              </select>
            </div>
          </div>

          {/* AI Model Parameters */}
          <ParameterCard
            title="AI Model Parameters"
            icon={<Cpu size={20} color="#9d4edd" />}
            parameters={[
              {
                label: 'Model Confidence',
                value: modelConfidence,
                onChange: setModelConfidence,
                min: 0,
                max: 1,
                step: 0.01,
                color: '#9d4edd'
              }
            ]}
          />

          {/* Environmental Conditions */}
          <div style={{
            background: 'rgba(26, 31, 58, 0.6)',
            border: '1px solid rgba(255, 159, 28, 0.2)',
            borderRadius: '12px',
            padding: '1.5rem',
            backdropFilter: 'blur(10px)'
          }}>
            <h3 style={{
              fontSize: '1rem',
              fontWeight: '600',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: '#ff9f1c'
            }}>
              <Eye size={20} />
              Environmental Conditions
            </h3>
            
            <SliderControl
              label="Visibility"
              value={visibility}
              onChange={setVisibility}
              color="#ff9f1c"
            />

            <div style={{ marginTop: '1rem' }}>
              <label style={{
                display: 'block',
                fontSize: '0.75rem',
                fontWeight: '600',
                color: '#ff9f1c',
                marginBottom: '0.5rem',
                letterSpacing: '0.1em',
                textTransform: 'uppercase'
              }}>
                Weather Conditions
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {['clear', 'rain', 'fog'].map(w => (
                  <button
                    key={w}
                    onClick={() => setWeather(w)}
                    style={{
                      flex: 1,
                      padding: '0.5rem',
                      background: weather === w ? 'rgba(255, 159, 28, 0.3)' : 'rgba(255, 159, 28, 0.1)',
                      border: `1px solid ${weather === w ? 'rgba(255, 159, 28, 0.6)' : 'rgba(255, 159, 28, 0.2)'}`,
                      borderRadius: '4px',
                      color: '#e0e6ed',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      textTransform: 'uppercase',
                      fontWeight: weather === w ? '700' : '500'
                    }}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginTop: '1rem' }}>
              <label style={{
                display: 'block',
                fontSize: '0.75rem',
                fontWeight: '600',
                color: '#ff9f1c',
                marginBottom: '0.5rem',
                letterSpacing: '0.1em',
                textTransform: 'uppercase'
              }}>
                Lighting Conditions
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {['day', 'dusk', 'night'].map(l => (
                  <button
                    key={l}
                    onClick={() => setLighting(l)}
                    style={{
                      flex: 1,
                      padding: '0.5rem',
                      background: lighting === l ? 'rgba(255, 159, 28, 0.3)' : 'rgba(255, 159, 28, 0.1)',
                      border: `1px solid ${lighting === l ? 'rgba(255, 159, 28, 0.6)' : 'rgba(255, 159, 28, 0.2)'}`,
                      borderRadius: '4px',
                      color: '#e0e6ed',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      textTransform: 'uppercase',
                      fontWeight: lighting === l ? '700' : '500'
                    }}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sensor Parameters */}
          <ParameterCard
            title="Sensor Health & Noise"
            icon={<Radio size={20} color="#06ffa5" />}
            parameters={[
              {
                label: 'Sensor Health',
                value: sensorHealth,
                onChange: setSensorHealth,
                min: 0,
                max: 1,
                step: 0.01,
                color: '#06ffa5'
              },
              {
                label: 'Sensor Noise',
                value: sensorNoise,
                onChange: setSensorNoise,
                min: 0,
                max: 1,
                step: 0.01,
                color: '#06ffa5'
              }
            ]}
          />
        </div>

        {/* Right Column: Results & Visualization */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Risk Assessment Display */}
          {assessment && (
            <div style={{
              background: 'rgba(26, 31, 58, 0.8)',
              border: `2px solid ${
                assessment.riskLevel === 'LOW' ? '#06ffa5' :
                assessment.riskLevel === 'MODERATE' ? '#ffbe0b' :
                assessment.riskLevel === 'ELEVATED' ? '#ff9f1c' :
                '#ff006e'
              }`,
              borderRadius: '12px',
              padding: '2rem',
              backdropFilter: 'blur(10px)',
              boxShadow: `0 0 40px ${
                assessment.riskLevel === 'LOW' ? 'rgba(6, 255, 165, 0.3)' :
                assessment.riskLevel === 'MODERATE' ? 'rgba(255, 190, 11, 0.3)' :
                assessment.riskLevel === 'ELEVATED' ? 'rgba(255, 159, 28, 0.3)' :
                'rgba(255, 0, 110, 0.3)'
              }`
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '2rem'
              }}>
                <div>
                  <div style={{
                    fontSize: '0.875rem',
                    color: '#a0aec0',
                    marginBottom: '0.5rem',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    fontWeight: '600'
                  }}>
                    System Decision
                  </div>
                  <div style={{
                    fontSize: '2rem',
                    fontWeight: '700',
                    color: assessment.decision === 'PROCEED' ? '#06ffa5' :
                           assessment.decision === 'PROCEED_WITH_CAUTION' ? '#ffbe0b' :
                           assessment.decision === 'HUMAN_REVIEW' ? '#ff9f1c' :
                           '#ff006e',
                    letterSpacing: '-0.02em'
                  }}>
                    {assessment.decision.replace(/_/g, ' ')}
                  </div>
                </div>
                <div style={{
                  padding: '1rem',
                  background: assessment.riskLevel === 'LOW' ? 'rgba(6, 255, 165, 0.2)' :
                             assessment.riskLevel === 'MODERATE' ? 'rgba(255, 190, 11, 0.2)' :
                             assessment.riskLevel === 'ELEVATED' ? 'rgba(255, 159, 28, 0.2)' :
                             'rgba(255, 0, 110, 0.2)',
                  borderRadius: '50%'
                }}>
                  {assessment.decision === 'PROCEED' ? <CheckCircle size={48} color="#06ffa5" /> :
                   assessment.decision === 'BLOCK' ? <XCircle size={48} color="#ff006e" /> :
                   <AlertTriangle size={48} color="#ff9f1c" />}
                </div>
              </div>

              {/* Composite Risk Score */}
              <div style={{ marginBottom: '2rem' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '0.5rem'
                }}>
                  <span style={{
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    color: '#a0aec0',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase'
                  }}>
                    Composite Risk Score
                  </span>
                  <span style={{
                    fontSize: '1.5rem',
                    fontWeight: '700',
                    color: assessment.riskLevel === 'LOW' ? '#06ffa5' :
                           assessment.riskLevel === 'MODERATE' ? '#ffbe0b' :
                           assessment.riskLevel === 'ELEVATED' ? '#ff9f1c' :
                           '#ff006e'
                  }}>
                    {(assessment.compositeRisk * 100).toFixed(1)}%
                  </span>
                </div>
                <div style={{
                  width: '100%',
                  height: '12px',
                  background: 'rgba(10, 14, 39, 0.8)',
                  borderRadius: '6px',
                  overflow: 'hidden',
                  border: '1px solid rgba(0, 245, 212, 0.2)'
                }}>
                  <div style={{
                    width: `${assessment.compositeRisk * 100}%`,
                    height: '100%',
                    background: assessment.riskLevel === 'LOW' ? 'linear-gradient(90deg, #06ffa5 0%, #00f5d4 100%)' :
                               assessment.riskLevel === 'MODERATE' ? 'linear-gradient(90deg, #ffbe0b 0%, #ff9f1c 100%)' :
                               assessment.riskLevel === 'ELEVATED' ? 'linear-gradient(90deg, #ff9f1c 0%, #ff006e 100%)' :
                               'linear-gradient(90deg, #ff006e 0%, #fb5607 100%)',
                    transition: 'width 0.5s ease'
                  }} />
                </div>
              </div>

              {/* Risk Breakdown */}
              <div>
                <div style={{
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  color: '#a0aec0',
                  marginBottom: '1rem',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase'
                }}>
                  Risk Factor Breakdown
                </div>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {Object.entries(assessment.breakdown).map(([key, value]) => (
                    <div key={key}>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.75rem',
                        marginBottom: '0.25rem'
                      }}>
                        <span style={{ textTransform: 'capitalize', color: '#cbd5e0' }}>
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </span>
                        <span style={{ fontWeight: '700', color: '#e0e6ed' }}>
                          {(value * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div style={{
                        width: '100%',
                        height: '6px',
                        background: 'rgba(10, 14, 39, 0.8)',
                        borderRadius: '3px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          width: `${value * 100}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #9d4edd 0%, #7209b7 100%)',
                          transition: 'width 0.3s ease'
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Intervention Required */}
              {assessment.interventionRequired && (
                <div style={{
                  marginTop: '1.5rem',
                  padding: '1rem',
                  background: 'rgba(255, 0, 110, 0.15)',
                  border: '1px solid rgba(255, 0, 110, 0.4)',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem'
                }}>
                  <AlertTriangle size={24} color="#ff006e" />
                  <div>
                    <div style={{ fontWeight: '700', color: '#ff006e', marginBottom: '0.25rem' }}>
                      INTERVENTION REQUIRED
                    </div>
                    <div style={{ fontSize: '0.875rem', color: '#e0e6ed' }}>
                      {assessment.decision === 'HUMAN_REVIEW' 
                        ? 'System requires human operator review before proceeding'
                        : 'Autonomous operation blocked - manual override needed'}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Simulation Log */}
          <div style={{
            background: 'rgba(26, 31, 58, 0.6)',
            border: '1px solid rgba(0, 245, 212, 0.2)',
            borderRadius: '12px',
            padding: '1.5rem',
            backdropFilter: 'blur(10px)'
          }}>
            <h3 style={{
              fontSize: '1rem',
              fontWeight: '600',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <Activity size={20} color="#00f5d4" />
              Simulation Log
            </h3>
            <div style={{
              maxHeight: '300px',
              overflowY: 'auto',
              fontFamily: '"Courier New", monospace',
              fontSize: '0.75rem'
            }}>
              {simulationLog.length === 0 ? (
                <div style={{ color: '#a0aec0', textAlign: 'center', padding: '2rem' }}>
                  No assessments run yet. Start the system to begin.
                </div>
              ) : (
                simulationLog.map((log, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '0.75rem',
                      marginBottom: '0.5rem',
                      background: 'rgba(10, 14, 39, 0.5)',
                      borderLeft: `3px solid ${
                        log.riskLevel === 'LOW' ? '#06ffa5' :
                        log.riskLevel === 'MODERATE' ? '#ffbe0b' :
                        log.riskLevel === 'ELEVATED' ? '#ff9f1c' :
                        '#ff006e'
                      }`,
                      borderRadius: '4px'
                    }}
                  >
                    <div style={{ color: '#a0aec0', marginBottom: '0.25rem' }}>
                      [{log.timestamp}] {log.scenario}
                    </div>
                    <div style={{ color: '#e0e6ed' }}>
                      Decision: <span style={{
                        fontWeight: '700',
                        color: log.decision === 'PROCEED' ? '#06ffa5' :
                               log.decision === 'PROCEED_WITH_CAUTION' ? '#ffbe0b' :
                               log.decision === 'HUMAN_REVIEW' ? '#ff9f1c' :
                               '#ff006e'
                      }}>
                        {log.decision}
                      </span> | Risk: {(log.compositeRisk * 100).toFixed(1)}%
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* System Info */}
          <div style={{
            background: 'rgba(26, 31, 58, 0.4)',
            border: '1px solid rgba(157, 78, 221, 0.2)',
            borderRadius: '12px',
            padding: '1.5rem',
            backdropFilter: 'blur(10px)'
          }}>
            <h3 style={{
              fontSize: '0.875rem',
              fontWeight: '600',
              marginBottom: '1rem',
              color: '#9d4edd',
              letterSpacing: '0.1em',
              textTransform: 'uppercase'
            }}>
              How SentinelAI Works
            </h3>
            <div style={{ fontSize: '0.875rem', lineHeight: '1.6', color: '#cbd5e0' }}>
              <p style={{ marginBottom: '0.75rem' }}>
                SentinelAI calculates a <strong>composite risk score</strong> using four weighted factors:
              </p>
              <ul style={{ margin: 0, paddingLeft: '1.5rem' }}>
                <li><strong>Confidence Uncertainty</strong> (35%) - Model's decision certainty</li>
                <li><strong>Environmental Risk</strong> (30%) - Weather, visibility, lighting</li>
                <li><strong>Sensor Risk</strong> (25%) - Hardware health and noise levels</li>
                <li><strong>Historical Risk</strong> (10%) - Pattern-based risk from past data</li>
              </ul>
              <p style={{ marginTop: '0.75rem', marginBottom: 0 }}>
                The system blocks or flags decisions when composite risk exceeds safe thresholds, 
                preventing AI from making confident decisions in uncertain conditions.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer style={{
        textAlign: 'center',
        marginTop: '3rem',
        paddingTop: '2rem',
        borderTop: '1px solid rgba(0, 245, 212, 0.1)',
        color: '#a0aec0',
        fontSize: '0.875rem'
      }}>
        <p style={{ margin: 0 }}>
          SentinelAI v1.0 - AI Self-Awareness Layer for Autonomous Systems
        </p>
      </footer>
    </div>
  );
}

// ========== HELPER COMPONENTS ==========

function ParameterCard({ title, icon, parameters }) {
  return (
    <div style={{
      background: 'rgba(26, 31, 58, 0.6)',
      border: '1px solid rgba(157, 78, 221, 0.2)',
      borderRadius: '12px',
      padding: '1.5rem',
      backdropFilter: 'blur(10px)'
    }}>
      <h3 style={{
        fontSize: '1rem',
        fontWeight: '600',
        marginBottom: '1rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        color: '#9d4edd'
      }}>
        {icon}
        {title}
      </h3>
      {parameters.map((param, idx) => (
        <SliderControl key={idx} {...param} />
      ))}
    </div>
  );
}

function SliderControl({ label, value, onChange, min = 0, max = 1, step = 0.01, color = '#00f5d4' }) {
  return (
    <div style={{ marginBottom: '1rem' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '0.5rem'
      }}>
        <label style={{
          fontSize: '0.75rem',
          fontWeight: '600',
          color,
          letterSpacing: '0.1em',
          textTransform: 'uppercase'
        }}>
          {label}
        </label>
        <span style={{
          fontSize: '0.875rem',
          fontWeight: '700',
          color: '#e0e6ed'
        }}>
          {(value * 100).toFixed(0)}%
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{
          width: '100%',
          height: '6px',
          background: `linear-gradient(to right, ${color} 0%, ${color} ${value * 100}%, rgba(10, 14, 39, 0.8) ${value * 100}%, rgba(10, 14, 39, 0.8) 100%)`,
          borderRadius: '3px',
          outline: 'none',
          cursor: 'pointer',
          appearance: 'none',
          WebkitAppearance: 'none'
        }}
      />
    </div>
  );
}
