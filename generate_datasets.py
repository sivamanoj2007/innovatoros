import json
from pathlib import Path

OUTPUT_DIR = Path("datasets")
OUTPUT_DIR.mkdir(exist_ok=True)


def docs_for(domain, prefix, titles):
    docs = []
    for i, title in enumerate(titles, start=1):
        docs.append({
            "id": f"{prefix}-{i}",
            "title": title,
            "text": title + " requires more intelligent workflows, real-time insights, and better coordination in modern systems.",
            "metadata": {
                "title": title,
                "domain": domain,
                "difficulty": "Medium" if i % 3 else "High",
                "impact_score": round(8.0 + ((i % 5) * 0.3), 1),
                "required_skills": ["Data Analysis", "Systems Design", "UX"] if i % 2 else ["AI", "API Design", "Product Strategy"],
                "source": f"{domain} Research Report",
                "sourceType": "Report"
            }
        })
    return docs

healthcare_titles = [
    "Hospital Queue Optimization",
    "Telehealth Access Personalization",
    "Prescription Compliance Support",
    "Clinical Staffing Demand Forecasting",
    "Patient Discharge Coordination",
    "Chronic Care Engagement",
    "Emergency Room Triage Automation",
    "Mental Health Outreach Tracking",
    "Medical Supplies Inventory Visibility",
    "Remote Monitoring for Senior Care",
    "Diagnostics Report Prioritization",
    "Preventive Screening Nudges",
    "Clinical Trial Recruitment Matching",
    "Specialty Referral Pathways",
    "Health Insurance Navigation",
    "Medication Refill Prediction",
    "Patient Feedback Synthesis",
    "Care Team Collaboration Hub",
    "Postoperative Recovery Check-ins",
    "Wellness Program Participation"
]
education_titles = [
    "Adaptive Tutoring Recommendation Engine",
    "Campus Mentorship Matching",
    "Curriculum Gap Analysis Tool",
    "Student Engagement Early Warning",
    "Hybrid Learning Experience Personalization",
    "Learning Resource Discovery",
    "Career Pathway Visualization",
    "Assessment Feedback Automation",
    "Study Group Formation Platform",
    "Academic Support Chatbot",
    "Scholarship Opportunity Alerting",
    "Registrar Workflow Simplification",
    "Classroom Accessibility Enhancements",
    "Peer Review Coordination",
    "Skill Credentialing Tracker",
    "Faculty Availability Matching",
    "Extracurricular Impact Analysis",
    "Onboarding Guidance for New Students",
    "Learning Outcome Transparency",
    "Continuing Education Path Planner"
]
agriculture_titles = [
    "Precision Irrigation Scheduling",
    "Crop Disease Early Detection",
    "Farm-to-Market Logistics Optimization",
    "Soil Health Recommendation System",
    "Smallholder Financial Access",
    "Predictive Harvest Planning",
    "Weather-Adaptive Planting Guidance",
    "Supply Chain Traceability Dashboard",
    "Sustainable Nutrient Management",
    "Farm Equipment Utilization Tracking",
    "Livestock Health Monitoring",
    "Water Usage Efficiency Alerts",
    "Farmer Training Content Delivery",
    "Market Price Forecasting",
    "Agri-input Waste Reduction",
    "Rural Distribution Network Mapping",
    "Community Seed Exchange Platform",
    "Crop Rotation Decision Support",
    "Urban Agriculture Resource Matching",
    "Smart Pest Management"
]
fintech_titles = [
    "Personal Budgeting Behavior Insight",
    "Credit Risk Transparency Portal",
    "Invoice Payment Automation",
    "Microloan Eligibility Matching",
    "Fraud Alert Personalization",
    "Savings Goal Recommendation Engine",
    "Investment Education Pathways",
    "Expense Categorization AI Assistant",
    "Regulatory Compliance Monitoring",
    "Digital Identity Verification Flow",
    "SMB Cash Flow Forecasting",
    "Subscription Management Simplification",
    "Cross-border Payment Optimization",
    "Fintech Adoption Support for Students",
    "Insurance Claim Workflow Guidance",
    "Loan Prequalification Experience",
    "Payroll Reconciliation Insights",
    "Financial Wellness Chat Support",
    "Billing Dispute Resolution Hub",
    "Open Banking API Discovery"
]
sustainability_titles = [
    "Campus Energy Demand Reduction",
    "Urban Waste Diversion Tracking",
    "Renewable Project Community Engagement",
    "Sustainable Transportation Incentives",
    "Plastic Reduction Feedback Loop",
    "Green Building Performance Monitor",
    "Carbon Footprint Education Tool",
    "Food Waste Rescue Platform",
    "Circular Materials Marketplace",
    "Sustainable Procurement Scorecard",
    "Biodiversity Impact Mapping",
    "Water Conservation Behavior Nudges",
    "Climate Resilience Planning Dashboard",
    "Urban Heat Island Mitigation",
    "Eco-friendly Commute Scheduling",
    "Smart Recycling Route Planning",
    "Sustainable Event Management",
    "Nature-based Stormwater Design",
    "Energy Efficiency Retrofits Tracker",
    "Community Sustainability Challenge"
]
smart_city_titles = [
    "Intelligent Traffic Signal Coordination",
    "Public Transit Crowd Prediction",
    "Urban Air Quality Alert System",
    "Smart Streetlight Energy Optimization",
    "Emergency Response Dispatch Routing",
    "Parking Availability Prediction",
    "Waste Collection Route Intelligence",
    "Accessible Mobility Wayfinding",
    "City Assets Condition Monitoring",
    "Pedestrian Safety Risk Alerts",
    "Shared Mobility Integration Hub",
    "City Service Request Prioritization",
    "Urban Noise Mapping Insights",
    "Smart Grid Load Balancing",
    "Neighborhood Resource Discovery",
    "Digital Inclusion Access Mapping",
    "Event Traffic Management",
    "Water Distribution Leak Detection",
    "Transit Fare Equity Analysis",
    "Urban Resilience Coordination"
]

mapping = [
    ("healthcare_problems.json", "Healthcare", "hc", healthcare_titles),
    ("education_problems.json", "Education", "ed", education_titles),
    ("agriculture_problems.json", "Agriculture", "ag", agriculture_titles),
    ("fintech_problems.json", "Fintech", "fn", fintech_titles),
    ("sustainability_problems.json", "Sustainability", "su", sustainability_titles),
    ("smart_city_problems.json", "Smart City", "sc", smart_city_titles),
]

for filename, domain, prefix, titles in mapping:
    docs = docs_for(domain, prefix, titles)
    with open(OUTPUT_DIR / filename, "w", encoding="utf-8") as f:
        json.dump(docs, f, indent=2, ensure_ascii=False)
    print(f"wrote {filename} ({len(docs)} docs)")
