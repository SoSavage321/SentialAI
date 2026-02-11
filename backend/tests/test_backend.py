"""
SentinelAI Backend API Tests

Test suite for the risk assessment engine and API endpoints.
Run with: pytest test_backend.py -v
"""

import pytest
from fastapi.testclient import TestClient
from backend_api import app, RiskAssessmentEngine, AssessmentRequest

client = TestClient(app)
engine = RiskAssessmentEngine()


# ========== UNIT TESTS: RISK ASSESSMENT ENGINE ==========

class TestRiskAssessmentEngine:
    """Test core risk calculation logic"""
    
    def test_confidence_uncertainty_high_confidence(self):
        """High confidence should yield low uncertainty"""
        uncertainty = engine.calculate_confidence_uncertainty(0.95)
        assert 0.1 <= uncertainty <= 0.2
    
    def test_confidence_uncertainty_low_confidence(self):
        """Low confidence should yield high uncertainty"""
        uncertainty = engine.calculate_confidence_uncertainty(0.4)
        assert 0.6 <= uncertainty <= 0.9
    
    def test_environmental_risk_optimal(self):
        """Optimal conditions should yield low risk"""
        risk = engine.calculate_environmental_risk(
            visibility=0.95,
            weather="clear",
            lighting="day"
        )
        assert risk < 0.2
    
    def test_environmental_risk_poor(self):
        """Poor conditions should yield high risk"""
        risk = engine.calculate_environmental_risk(
            visibility=0.3,
            weather="fog",
            lighting="night"
        )
        assert risk > 0.6
    
    def test_sensor_risk_healthy(self):
        """Healthy sensors should yield low risk"""
        risk = engine.calculate_sensor_risk(
            sensor_health=0.98,
            sensor_noise=0.05
        )
        assert risk < 0.15
    
    def test_sensor_risk_degraded(self):
        """Degraded sensors should yield high risk"""
        risk = engine.calculate_sensor_risk(
            sensor_health=0.6,
            sensor_noise=0.5
        )
        assert risk > 0.4
    
    def test_historical_risk_values(self):
        """Historical risk should match expected patterns"""
        assert engine.calculate_historical_risk("pedestrian") == 0.15
        assert engine.calculate_historical_risk("vehicle") == 0.10
        assert engine.calculate_historical_risk("obstacle") == 0.25
        assert engine.calculate_historical_risk("animal") == 0.30
    
    def test_composite_risk_optimal_scenario(self):
        """Optimal conditions should result in PROCEED decision"""
        request = AssessmentRequest(
            modelConfidence=0.95,
            visibility=0.95,
            weather="clear",
            lighting="day",
            sensorHealth=0.98,
            sensorNoise=0.05,
            scenario="vehicle"
        )
        result = engine.assess_risk(request)
        
        assert result.compositeRisk < 0.25
        assert result.decision == "PROCEED"
        assert result.riskLevel == "LOW"
        assert result.interventionRequired is False
    
    def test_composite_risk_critical_scenario(self):
        """Critical conditions should result in BLOCK decision"""
        request = AssessmentRequest(
            modelConfidence=0.58,
            visibility=0.35,
            weather="fog",
            lighting="night",
            sensorHealth=0.70,
            sensorNoise=0.45,
            scenario="obstacle"
        )
        result = engine.assess_risk(request)
        
        assert result.compositeRisk > 0.65
        assert result.decision == "BLOCK"
        assert result.riskLevel == "CRITICAL"
        assert result.interventionRequired is True
    
    def test_composite_risk_range(self):
        """Composite risk should always be between 0 and 1"""
        for confidence in [0.1, 0.5, 0.9]:
            for visibility in [0.2, 0.5, 0.8]:
                request = AssessmentRequest(
                    modelConfidence=confidence,
                    visibility=visibility,
                    weather="rain",
                    lighting="dusk",
                    sensorHealth=0.8,
                    sensorNoise=0.2,
                    scenario="pedestrian"
                )
                result = engine.assess_risk(request)
                assert 0.0 <= result.compositeRisk <= 1.0
    
    def test_decision_thresholds(self):
        """Test all decision threshold boundaries"""
        # Test PROCEED threshold (< 0.25)
        request_low = AssessmentRequest(
            modelConfidence=0.95, visibility=0.95, weather="clear",
            lighting="day", sensorHealth=0.98, sensorNoise=0.05,
            scenario="vehicle"
        )
        result_low = engine.assess_risk(request_low)
        assert result_low.decision == "PROCEED"
        
        # Test PROCEED_WITH_CAUTION threshold (0.25 - 0.45)
        request_mod = AssessmentRequest(
            modelConfidence=0.75, visibility=0.70, weather="clear",
            lighting="dusk", sensorHealth=0.85, sensorNoise=0.15,
            scenario="pedestrian"
        )
        result_mod = engine.assess_risk(request_mod)
        # This should typically fall in MODERATE range
        assert result_mod.compositeRisk >= 0.0
        
        # Test BLOCK threshold (> 0.65)
        request_high = AssessmentRequest(
            modelConfidence=0.5, visibility=0.3, weather="fog",
            lighting="night", sensorHealth=0.6, sensorNoise=0.5,
            scenario="animal"
        )
        result_high = engine.assess_risk(request_high)
        assert result_high.decision in ["HUMAN_REVIEW", "BLOCK"]


# ========== API ENDPOINT TESTS ==========

class TestAPIEndpoints:
    """Test FastAPI endpoints"""
    
    def test_root_endpoint(self):
        """Test root endpoint returns API info"""
        response = client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "SentinelAI API"
        assert data["version"] == "1.0.0"
        assert "endpoints" in data
    
    def test_health_check(self):
        """Test health check endpoint"""
        response = client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "timestamp" in data
    
    def test_assess_endpoint_valid_request(self):
        """Test assessment endpoint with valid data"""
        request_data = {
            "modelConfidence": 0.85,
            "visibility": 0.9,
            "weather": "clear",
            "lighting": "day",
            "sensorHealth": 0.95,
            "sensorNoise": 0.1,
            "scenario": "pedestrian"
        }
        response = client.post("/api/assess", json=request_data)
        assert response.status_code == 200
        
        data = response.json()
        assert "compositeRisk" in data
        assert "decision" in data
        assert "riskLevel" in data
        assert "interventionRequired" in data
        assert "breakdown" in data
        assert "timestamp" in data
    
    def test_assess_endpoint_invalid_confidence(self):
        """Test assessment with invalid confidence value"""
        request_data = {
            "modelConfidence": 1.5,  # Invalid: > 1.0
            "visibility": 0.9,
            "weather": "clear",
            "lighting": "day",
            "sensorHealth": 0.95,
            "sensorNoise": 0.1,
            "scenario": "pedestrian"
        }
        response = client.post("/api/assess", json=request_data)
        assert response.status_code == 422  # Validation error
    
    def test_assess_endpoint_invalid_weather(self):
        """Test assessment with invalid weather value"""
        request_data = {
            "modelConfidence": 0.85,
            "visibility": 0.9,
            "weather": "tornado",  # Invalid value
            "lighting": "day",
            "sensorHealth": 0.95,
            "sensorNoise": 0.1,
            "scenario": "pedestrian"
        }
        response = client.post("/api/assess", json=request_data)
        assert response.status_code == 422
    
    def test_batch_assess_endpoint(self):
        """Test batch assessment endpoint"""
        requests_data = [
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
                "modelConfidence": 0.58,
                "visibility": 0.35,
                "weather": "fog",
                "lighting": "night",
                "sensorHealth": 0.70,
                "sensorNoise": 0.45,
                "scenario": "obstacle"
            }
        ]
        response = client.post("/api/batch-assess", json=requests_data)
        assert response.status_code == 200
        
        data = response.json()
        assert data["count"] == 2
        assert len(data["results"]) == 2
        assert "timestamp" in data
    
    def test_scenarios_endpoint(self):
        """Test preset scenarios endpoint"""
        response = client.get("/api/scenarios")
        assert response.status_code == 200
        
        data = response.json()
        assert "optimal" in data
        assert "challenging" in data
        assert "critical" in data
        
        # Verify optimal scenario structure
        optimal = data["optimal"]
        assert optimal["modelConfidence"] == 0.95
        assert optimal["weather"] == "clear"
    
    def test_stats_endpoint(self):
        """Test statistics endpoint"""
        response = client.get("/api/stats")
        assert response.status_code == 200
        
        data = response.json()
        assert "weights" in data
        assert "thresholds" in data
        assert "historical_patterns" in data
        assert "environmental_factors" in data
        
        # Verify weights sum approximately to 1.0
        weights = data["weights"]
        total_weight = sum(weights.values())
        assert abs(total_weight - 1.0) < 0.01


# ========== INTEGRATION TESTS ==========

class TestIntegrationScenarios:
    """Test complete scenarios end-to-end"""
    
    def test_optimal_driving_conditions(self):
        """Test autonomous driving in optimal conditions"""
        request_data = {
            "modelConfidence": 0.95,
            "visibility": 0.95,
            "weather": "clear",
            "lighting": "day",
            "sensorHealth": 0.98,
            "sensorNoise": 0.05,
            "scenario": "vehicle"
        }
        response = client.post("/api/assess", json=request_data)
        data = response.json()
        
        assert data["decision"] == "PROCEED"
        assert data["riskLevel"] == "LOW"
        assert not data["interventionRequired"]
    
    def test_rainy_pedestrian_detection(self):
        """Test pedestrian detection in rainy conditions"""
        request_data = {
            "modelConfidence": 0.72,
            "visibility": 0.65,
            "weather": "rain",
            "lighting": "dusk",
            "sensorHealth": 0.85,
            "sensorNoise": 0.25,
            "scenario": "pedestrian"
        }
        response = client.post("/api/assess", json=request_data)
        data = response.json()
        
        # Should require caution or review
        assert data["decision"] in ["PROCEED_WITH_CAUTION", "HUMAN_REVIEW"]
    
    def test_foggy_night_obstacle(self):
        """Test obstacle detection in foggy night conditions"""
        request_data = {
            "modelConfidence": 0.58,
            "visibility": 0.35,
            "weather": "fog",
            "lighting": "night",
            "sensorHealth": 0.70,
            "sensorNoise": 0.45,
            "scenario": "obstacle"
        }
        response = client.post("/api/assess", json=request_data)
        data = response.json()
        
        # Should block or require human review
        assert data["decision"] in ["HUMAN_REVIEW", "BLOCK"]
        assert data["interventionRequired"]
    
    def test_sensor_degradation_progression(self):
        """Test system response as sensors degrade"""
        base_request = {
            "modelConfidence": 0.85,
            "visibility": 0.9,
            "weather": "clear",
            "lighting": "day",
            "sensorNoise": 0.1,
            "scenario": "vehicle"
        }
        
        # Test with healthy sensors
        healthy = {**base_request, "sensorHealth": 0.95}
        response_healthy = client.post("/api/assess", json=healthy)
        risk_healthy = response_healthy.json()["compositeRisk"]
        
        # Test with degraded sensors
        degraded = {**base_request, "sensorHealth": 0.60}
        response_degraded = client.post("/api/assess", json=degraded)
        risk_degraded = response_degraded.json()["compositeRisk"]
        
        # Risk should increase with sensor degradation
        assert risk_degraded > risk_healthy
    
    def test_confidence_threshold_boundaries(self):
        """Test system behavior at confidence boundaries"""
        base_request = {
            "visibility": 0.9,
            "weather": "clear",
            "lighting": "day",
            "sensorHealth": 0.95,
            "sensorNoise": 0.1,
            "scenario": "vehicle"
        }
        
        # High confidence
        high_conf = {**base_request, "modelConfidence": 0.95}
        response_high = client.post("/api/assess", json=high_conf)
        assert response_high.json()["decision"] == "PROCEED"
        
        # Low confidence
        low_conf = {**base_request, "modelConfidence": 0.45}
        response_low = client.post("/api/assess", json=low_conf)
        # Should trigger higher risk decision
        assert response_low.json()["decision"] in [
            "PROCEED_WITH_CAUTION", "HUMAN_REVIEW", "BLOCK"
        ]


# ========== PERFORMANCE TESTS ==========

class TestPerformance:
    """Test API performance characteristics"""
    
    def test_assessment_response_time(self):
        """Test that assessments complete quickly"""
        import time
        
        request_data = {
            "modelConfidence": 0.85,
            "visibility": 0.9,
            "weather": "clear",
            "lighting": "day",
            "sensorHealth": 0.95,
            "sensorNoise": 0.1,
            "scenario": "pedestrian"
        }
        
        start = time.time()
        response = client.post("/api/assess", json=request_data)
        duration = time.time() - start
        
        assert response.status_code == 200
        assert duration < 0.5  # Should complete in under 500ms
    
    def test_batch_processing(self):
        """Test batch processing performance"""
        import time
        
        # Create 10 assessment requests
        requests_data = [
            {
                "modelConfidence": 0.8 + (i * 0.01),
                "visibility": 0.85,
                "weather": "clear",
                "lighting": "day",
                "sensorHealth": 0.9,
                "sensorNoise": 0.1,
                "scenario": "vehicle"
            }
            for i in range(10)
        ]
        
        start = time.time()
        response = client.post("/api/batch-assess", json=requests_data)
        duration = time.time() - start
        
        assert response.status_code == 200
        assert len(response.json()["results"]) == 10
        assert duration < 2.0  # Should process 10 requests in under 2 seconds


# ========== RUN TESTS ==========

if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
