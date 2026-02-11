"""
SentinelAI Backend API
FastAPI implementation of the Risk Assessment Engine

This provides a production-ready REST API for the SentinelAI system.
It can be deployed independently and consumed by any frontend.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, validator
from typing import Literal, Dict
from datetime import datetime
import random
import uvicorn

# ========== DATA MODELS ==========

class AssessmentRequest(BaseModel):
    """Request model for risk assessment"""
    modelConfidence: float = Field(..., ge=0.0, le=1.0, description="AI model confidence score")
    visibility: float = Field(..., ge=0.0, le=1.0, description="Environmental visibility")
    weather: Literal["clear", "rain", "fog"] = Field(..., description="Weather conditions")
    lighting: Literal["day", "dusk", "night"] = Field(..., description="Lighting conditions")
    sensorHealth: float = Field(..., ge=0.0, le=1.0, description="Sensor hardware health")
    sensorNoise: float = Field(..., ge=0.0, le=1.0, description="Sensor signal noise level")
    scenario: Literal["pedestrian", "vehicle", "obstacle", "signal", "animal"] = Field(
        ..., description="Detection scenario type"
    )

    class Config:
        schema_extra = {
            "example": {
                "modelConfidence": 0.85,
                "visibility": 0.9,
                "weather": "clear",
                "lighting": "day",
                "sensorHealth": 0.95,
                "sensorNoise": 0.1,
                "scenario": "pedestrian"
            }
        }


class RiskBreakdown(BaseModel):
    """Individual risk component breakdown"""
    confidenceUncertainty: float
    environmentalRisk: float
    sensorRisk: float
    historicalRisk: float


class AssessmentResponse(BaseModel):
    """Response model for risk assessment"""
    compositeRisk: float = Field(..., ge=0.0, le=1.0, description="Weighted composite risk score")
    decision: Literal["PROCEED", "PROCEED_WITH_CAUTION", "HUMAN_REVIEW", "BLOCK"]
    riskLevel: Literal["LOW", "MODERATE", "ELEVATED", "CRITICAL"]
    interventionRequired: bool
    breakdown: RiskBreakdown
    timestamp: str


# ========== RISK ASSESSMENT ENGINE ==========

class RiskAssessmentEngine:
    """Core risk calculation engine"""
    
    def __init__(self):
        self.weights = {
            "confidence": 0.35,
            "environmental": 0.30,
            "sensor": 0.25,
            "historical": 0.10
        }
        
        self.historical_patterns = {
            "pedestrian": 0.15,
            "vehicle": 0.10,
            "obstacle": 0.25,
            "signal": 0.12,
            "animal": 0.30
        }
        
        self.weather_risk = {
            "clear": 0.1,
            "rain": 0.5,
            "fog": 0.8
        }
        
        self.lighting_risk = {
            "day": 0.1,
            "dusk": 0.4,
            "night": 0.7
        }
    
    def calculate_confidence_uncertainty(self, confidence: float) -> float:
        """
        Convert model confidence into uncertainty metric.
        
        High confidence → Low uncertainty
        Low confidence → High uncertainty
        """
        if confidence > 0.9:
            return 0.1 + (random.random() * 0.1)
        elif confidence > 0.7:
            return 0.2 + (random.random() * 0.2)
        elif confidence > 0.5:
            return 0.4 + (random.random() * 0.2)
        else:
            return 0.6 + (random.random() * 0.3)
    
    def calculate_environmental_risk(
        self,
        visibility: float,
        weather: str,
        lighting: str
    ) -> float:
        """
        Calculate risk from environmental conditions.
        
        Combines visibility, weather, and lighting factors.
        """
        visibility_risk = 1.0 - visibility
        weather_risk = self.weather_risk[weather]
        lighting_risk = self.lighting_risk[lighting]
        
        return (
            visibility_risk * 0.4 +
            weather_risk * 0.35 +
            lighting_risk * 0.25
        )
    
    def calculate_sensor_risk(
        self,
        sensor_health: float,
        sensor_noise: float
    ) -> float:
        """
        Calculate risk from sensor hardware conditions.
        
        Poor health and high noise increase risk.
        """
        health_risk = 1.0 - sensor_health
        noise_risk = sensor_noise
        
        return health_risk * 0.6 + noise_risk * 0.4
    
    def calculate_historical_risk(self, scenario: str) -> float:
        """
        Retrieve pattern-based risk from historical data.
        
        Different scenarios have different base risk levels.
        """
        return self.historical_patterns[scenario]
    
    def assess_risk(self, request: AssessmentRequest) -> AssessmentResponse:
        """
        Main risk assessment function.
        
        Calculates composite risk score and determines decision.
        """
        # Calculate individual risk components
        confidence_uncertainty = self.calculate_confidence_uncertainty(
            request.modelConfidence
        )
        environmental_risk = self.calculate_environmental_risk(
            request.visibility,
            request.weather,
            request.lighting
        )
        sensor_risk = self.calculate_sensor_risk(
            request.sensorHealth,
            request.sensorNoise
        )
        historical_risk = self.calculate_historical_risk(request.scenario)
        
        # Weighted composite risk
        composite_risk = (
            confidence_uncertainty * self.weights["confidence"] +
            environmental_risk * self.weights["environmental"] +
            sensor_risk * self.weights["sensor"] +
            historical_risk * self.weights["historical"]
        )
        
        # Ensure risk is clamped to [0, 1]
        composite_risk = min(composite_risk, 1.0)
        
        # Determine decision based on risk thresholds
        if composite_risk < 0.25:
            decision = "PROCEED"
            risk_level = "LOW"
            intervention_required = False
        elif composite_risk < 0.45:
            decision = "PROCEED_WITH_CAUTION"
            risk_level = "MODERATE"
            intervention_required = False
        elif composite_risk < 0.65:
            decision = "HUMAN_REVIEW"
            risk_level = "ELEVATED"
            intervention_required = True
        else:
            decision = "BLOCK"
            risk_level = "CRITICAL"
            intervention_required = True
        
        return AssessmentResponse(
            compositeRisk=composite_risk,
            decision=decision,
            riskLevel=risk_level,
            interventionRequired=intervention_required,
            breakdown=RiskBreakdown(
                confidenceUncertainty=confidence_uncertainty,
                environmentalRisk=environmental_risk,
                sensorRisk=sensor_risk,
                historicalRisk=historical_risk
            ),
            timestamp=datetime.utcnow().isoformat() + "Z"
        )


# ========== FASTAPI APPLICATION ==========

app = FastAPI(
    title="SentinelAI API",
    description="Predictive Risk Intelligence for Autonomous Systems",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware for cross-origin requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify allowed origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize risk engine
risk_engine = RiskAssessmentEngine()


# ========== API ENDPOINTS ==========

@app.get("/")
def read_root():
    """Root endpoint - API information"""
    return {
        "name": "SentinelAI API",
        "version": "1.0.0",
        "description": "Predictive Risk Intelligence for Autonomous Systems",
        "endpoints": {
            "assess": "/api/assess",
            "health": "/health",
            "docs": "/docs"
        }
    }


@app.get("/health")
def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat() + "Z"
    }


@app.post("/api/assess", response_model=AssessmentResponse)
def assess_risk(request: AssessmentRequest):
    """
    Assess risk for an autonomous system decision.
    
    Takes AI model confidence, environmental conditions, sensor health,
    and scenario type. Returns composite risk score and decision.
    
    **Decision Thresholds:**
    - < 25%: PROCEED (safe to operate)
    - 25-45%: PROCEED_WITH_CAUTION (watchful operation)
    - 45-65%: HUMAN_REVIEW (operator oversight required)
    - > 65%: BLOCK (unsafe, intervention mandatory)
    """
    try:
        result = risk_engine.assess_risk(request)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/batch-assess")
def batch_assess(requests: list[AssessmentRequest]):
    """
    Batch assessment endpoint for multiple scenarios.
    
    Accepts a list of assessment requests and returns results for all.
    """
    try:
        results = [risk_engine.assess_risk(req) for req in requests]
        return {
            "count": len(results),
            "results": results,
            "timestamp": datetime.utcnow().isoformat() + "Z"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/scenarios")
def get_preset_scenarios():
    """
    Get preset test scenarios.
    
    Returns optimal, challenging, and critical scenario configurations.
    """
    return {
        "optimal": {
            "modelConfidence": 0.95,
            "visibility": 0.95,
            "weather": "clear",
            "lighting": "day",
            "sensorHealth": 0.98,
            "sensorNoise": 0.05,
            "scenario": "vehicle"
        },
        "challenging": {
            "modelConfidence": 0.72,
            "visibility": 0.65,
            "weather": "rain",
            "lighting": "dusk",
            "sensorHealth": 0.85,
            "sensorNoise": 0.25,
            "scenario": "pedestrian"
        },
        "critical": {
            "modelConfidence": 0.58,
            "visibility": 0.35,
            "weather": "fog",
            "lighting": "night",
            "sensorHealth": 0.70,
            "sensorNoise": 0.45,
            "scenario": "obstacle"
        }
    }


@app.get("/api/stats")
def get_statistics():
    """
    Get risk assessment statistics and thresholds.
    
    Returns weight configuration and decision thresholds.
    """
    return {
        "weights": risk_engine.weights,
        "thresholds": {
            "proceed": {"min": 0.0, "max": 0.25},
            "caution": {"min": 0.25, "max": 0.45},
            "review": {"min": 0.45, "max": 0.65},
            "block": {"min": 0.65, "max": 1.0}
        },
        "historical_patterns": risk_engine.historical_patterns,
        "environmental_factors": {
            "weather": risk_engine.weather_risk,
            "lighting": risk_engine.lighting_risk
        }
    }


# ========== RUN SERVER ==========

if __name__ == "__main__":
    uvicorn.run(
        "backend_api:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
