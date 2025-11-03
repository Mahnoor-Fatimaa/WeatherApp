import time
import hmac
import hashlib
import base64
import json

SECRET_KEY = b"my_secret_key"

def generate_token(user_id, expires_in=60):
    payload = {"user_id": user_id, "exp": int(time.time()) + expires_in}
    data = json.dumps(payload).encode()
    signature = hmac.new(SECRET_KEY, data, hashlib.sha256).digest()
    token = base64.urlsafe_b64encode(data + b"." + signature).decode()
    return token

def verify_token(token):
    try:
        decoded = base64.urlsafe_b64decode(token.encode())
        data, signature = decoded.rsplit(b".", 1)
        expected_sig = hmac.new(SECRET_KEY, data, hashlib.sha256).digest()
        if not hmac.compare_digest(signature, expected_sig):
            return None
        payload = json.loads(data)
        if payload["exp"] < time.time():
            return None
        return payload["user_id"]
    except Exception:
        return None

if __name__ == "__main__":
    token = generate_token("alice", expires_in=10)
    print("Generated Token:", token)
    time.sleep(5)
    print("Verified (before expiry):", verify_token(token))
    time.sleep(6)
    print("Verified (after expiry):", verify_token(token))
