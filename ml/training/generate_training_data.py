"""
Generate synthetic training data for ML models
"""
import pandas as pd
import numpy as np
import os
import random

def generate_threat_training_data(n_samples=2000):
    """Generate synthetic threat classification training data"""
    
    templates = {
        'phishing': [
            "Your {service} account has been suspended. Verify your identity immediately at {url}",
            "Unusual sign-in activity detected on your {service} account. Secure your account: {url}",
            "Your {service} password will expire in {hours} hours. Reset now: {url}",
            "We detected unauthorized access to your {service}. Confirm your details: {url}",
            "Important: Your {service} account needs verification. Click here: {url}",
            "Security alert: Your {service} account was accessed from {location}. Verify: {url}",
            "Your {service} subscription payment failed. Update payment method: {url}",
            "Confirm your {service} identity to avoid account suspension: {url}",
            "{service} Security: Unusual login from {location}. Was this you? {url}",
            "Your account will be locked in {hours} hours. Verify now: {url}"
        ],
        'scam': [
            "Congratulations! You've won ${amount} in the {lottery} lottery! Claim now: {url}",
            "EXCLUSIVE: Make ${amount} per week working from home! No experience needed: {url}",
            "You've been selected to receive a free {item}! Claim before it expires: {url}",
            "Invest ${amount} today and earn {percent}% returns guaranteed! Limited spots: {url}",
            "ALERT: You've inherited ${amount} from a distant relative. Contact us: {url}",
            "Free {item} giveaway! Only {number} left. Get yours now: {url}",
            "Earn ${amount} daily with our AI trading bot. Risk-free guaranteed returns: {url}",
            "You are our lucky winner! Prize: ${amount}. Pay processing fee to claim: {url}",
            "Secret shopper opportunity: earn ${amount}/hour shopping online! Apply: {url}",
            "Limited time: Get a free {item} worth ${amount}. Just pay shipping: {url}"
        ],
        'socialEngineering': [
            "Hi, this is {name} from IT. We need your password for an urgent system update",
            "I'm {title} and I need you to wire ${amount} to this account immediately. Keep this confidential",
            "This is {name} from HR. We need your SSN to process your bonus payment",
            "Emergency: {name} asked me to get the server credentials from you. It's urgent",
            "Can you hold the door? I forgot my badge. I'm {name} from {department}",
            "I'm calling from {company} support. We detected a virus. Give me remote access to fix it",
            "Your {title} needs you to buy gift cards for a client. Don't tell anyone",
            "I found a USB drive in the parking lot labeled '{label}'. Should I plug it in?",
            "Hi, I'm the new intern. Can you share your login so I can access the system?",
            "This is {name} from the bank. We need to verify your account details over the phone"
        ],
        'maliciousLink': [
            "Click here for free software download: {url}",
            "Your Flash Player is outdated. Update now: {url}",
            "Watch {movie} for free in HD: {url}",
            "Download the latest {software} crack: {url}",
            "Free antivirus scan for your computer: {url}",
            "Your browser needs this plugin to view content: {url}",
            "Scan this QR code for a special offer",
            "Check out this amazing deal I found: {shorturl}",
            "Download leaked {content} here: {url}",
            "Install this browser extension for faster internet: {url}"
        ],
        'credentialTheft': [
            "Enter your {service} username and password to verify your account",
            "Sign in with your {service} credentials to view this document",
            "Your {service} session has expired. Re-enter your password",
            "Complete this survey and login with your {service} account to win",
            "Connect to free WiFi. Login with your email and password",
            "Verify your identity: enter your username, password, and security code",
            "Your {service} account needs reauthorization. Enter credentials below",
            "Access denied. Please re-enter your {service} login details",
            "Install this extension. It needs permission to read all your passwords",
            "Enter your bank account number and PIN to verify your identity"
        ],
        'passwordSecurity': [
            "My password is password123 and I use it everywhere",
            "I wrote my passwords on a sticky note on my monitor",
            "Should I enable two-factor authentication?",
            "I share my Netflix password with 10 friends",
            "My security questions use real answers from my social media",
            "I use a different strong password for every account",
            "I never change my passwords because they're hard to remember",
            "My password is my birthday followed by my name",
            "I use a password manager to store all my credentials securely",
            "My company requires passwords to be at least 16 characters with special symbols"
        ],
        'safe': [
            "Your order #{order} has been shipped. Track at {official_url}",
            "Meeting reminder: Team sync at 3 PM today in Conference Room B",
            "Your monthly bank statement is available in your online banking portal",
            "Google verification code: G-{code}. Don't share this code",
            "Windows Update available: Security patch KB{number}. Install from Settings",
            "Your bill of ${amount} is due on {date}. Pay through our app",
            "Reminder: Your dentist appointment is tomorrow at 10 AM",
            "Your flight {airline} {flight} departs at {time} from Gate {gate}",
            "Weekly team newsletter: Q4 goals update and upcoming events",
            "Your package was delivered today at {time}. Photo available in the app"
        ]
    }
    
    services = ['Gmail', 'PayPal', 'Netflix', 'Amazon', 'Microsoft', 'Apple', 'Instagram', 'Facebook']
    locations = ['Moscow, Russia', 'Beijing, China', 'Lagos, Nigeria', 'Unknown Location', 'New Delhi, India']
    urls = ['secure-verify.com/login', 'account-check.net', 'verify-now.org', 'update-secure.com']
    short_urls = ['bit.ly/x7k9m2', 'tinyurl.com/abc123', 't.co/xyz789']
    names = ['John', 'Sarah', 'Michael', 'Priya', 'David', 'Maria']
    titles = ['CEO', 'VP', 'Director', 'Manager']
    items = ['iPhone 16', 'MacBook Pro', 'Samsung Galaxy', 'PlayStation 5', 'Gift Card']
    
    data = []
    
    for category, templates_list in templates.items():
        samples_per_cat = n_samples // len(templates)
        for _ in range(samples_per_cat):
            template = random.choice(templates_list)
            text = template.format(
                service=random.choice(services),
                url=random.choice(urls),
                shorturl=random.choice(short_urls),
                hours=random.choice([12, 24, 48]),
                location=random.choice(locations),
                amount=random.choice([500, 1000, 5000, 10000, 50000, 100000, 2500000]),
                lottery=random.choice(['International', 'Global', 'National', 'Royal']),
                item=random.choice(items),
                percent=random.choice([100, 200, 300, 500]),
                number=random.choice([5, 10, 23, 50, 100]),
                name=random.choice(names),
                title=random.choice(titles),
                department=random.choice(['Marketing', 'Engineering', 'Finance', 'HR']),
                company=random.choice(services),
                label=random.choice(['Salary List Q4', 'Project Secrets', 'Passwords', 'Confidential']),
                software=random.choice(['Photoshop', 'Windows', 'Office', 'Premiere']),
                movie=random.choice(['Latest Blockbuster', 'Avengers', 'Popular Movie 2024']),
                content=random.choice(['documents', 'photos', 'data']),
                order=str(random.randint(100000, 999999)),
                official_url=random.choice(['amazon.com/orders', 'fedex.com/track']),
                code=str(random.randint(100000, 999999)),
                date=f"March {random.randint(15, 30)}, 2024",
                airline=random.choice(['AA', 'UA', 'DL', 'AI']),
                flight=str(random.randint(100, 9999)),
                time=f"{random.randint(1,12)}:{random.choice(['00','15','30','45'])} {'AM' if random.random() > 0.5 else 'PM'}",
                gate=random.choice(['A1', 'B3', 'C12', 'D7'])
            )
            data.append({'text': text, 'category': category})
    
    df = pd.DataFrame(data)
    df = df.sample(frac=1, random_state=42).reset_index(drop=True)
    
    os.makedirs(os.path.join(os.path.dirname(__file__), '..', 'datasets'), exist_ok=True)
    output_path = os.path.join(os.path.dirname(__file__), '..', 'datasets', 'threat_training_data.csv')
    df.to_csv(output_path, index=False)
    print(f"Generated {len(df)} training samples → {output_path}")
    
    return df


def generate_risk_training_data(n_samples=1000):
    """Generate synthetic user risk prediction training data"""
    np.random.seed(42)
    
    data = []
    for _ in range(n_samples):
        risk_level = np.random.choice(['LOW', 'MEDIUM', 'HIGH'], p=[0.3, 0.4, 0.3])
        
        if risk_level == 'LOW':
            accuracy = np.random.uniform(75, 98)
            completed = np.random.randint(20, 100)
            streak = np.random.randint(5, 20)
            hint_ratio = np.random.uniform(0, 0.1)
            avg_response = np.random.uniform(3, 10)
            cat_diversity = np.random.randint(5, 8)
        elif risk_level == 'MEDIUM':
            accuracy = np.random.uniform(50, 80)
            completed = np.random.randint(5, 40)
            streak = np.random.randint(1, 10)
            hint_ratio = np.random.uniform(0.1, 0.3)
            avg_response = np.random.uniform(8, 20)
            cat_diversity = np.random.randint(3, 6)
        else:
            accuracy = np.random.uniform(20, 55)
            completed = np.random.randint(1, 15)
            streak = np.random.randint(0, 3)
            hint_ratio = np.random.uniform(0.25, 0.6)
            avg_response = np.random.uniform(15, 45)
            cat_diversity = np.random.randint(1, 4)
        
        data.append({
            'accuracy': round(accuracy, 1),
            'completed_scenarios': completed,
            'best_streak': streak,
            'hint_ratio': round(hint_ratio, 3),
            'avg_response_time': round(avg_response, 1),
            'category_diversity': cat_diversity,
            'risk_level': risk_level
        })
    
    df = pd.DataFrame(data)
    
    os.makedirs(os.path.join(os.path.dirname(__file__), '..', 'datasets'), exist_ok=True)
    output_path = os.path.join(os.path.dirname(__file__), '..', 'datasets', 'risk_training_data.csv')
    df.to_csv(output_path, index=False)
    print(f"Generated {len(df)} risk samples → {output_path}")
    
    return df


if __name__ == '__main__':
    generate_threat_training_data()
    generate_risk_training_data()
    print("\n✅ All training data generated!")
