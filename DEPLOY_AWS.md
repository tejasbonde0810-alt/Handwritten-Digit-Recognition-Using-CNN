# Deploying to AWS EC2

## 1. Launch an EC2 Instance
1. Go to **AWS Console → EC2 → Launch Instance**.
2. Choose **Ubuntu Server 22.04 LTS** (64-bit x86).
3. Instance type:
   - `t3.small` (2 GB RAM) recommended for TensorFlow.
   - `t2.micro` / `t3.micro` (1 GB RAM) works if you add a 2 GB swap file (steps below).
4. Create or select a **Key pair (`.pem`)** for SSH.
5. Under **Network settings**, allow:
   - **SSH** (port `22`) from your IP
   - **HTTP** (port `80`) from anywhere (`0.0.0.0/0`)
   - **Custom TCP** (port `5000`) from anywhere (optional, if testing without Nginx)

## 2. Connect to Your Instance
```bash
ssh -i /path/to/your-key.pem ubuntu@<EC2_PUBLIC_IP>
```

## 3. (If using 1 GB RAM) Add Swap Space
```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## 4. Deploy with Docker (Recommended)
Install Docker:
```bash
sudo apt-get update
sudo apt-get install -y docker.io git
sudo usermod -aG docker ubuntu
newgrp docker
```

Clone your repository (push your latest changes to GitHub first) and run:
```bash
git clone <YOUR_REPO_URL>
cd christmas_digit_recognizer
docker build -t digit-recognizer .
docker run -d --name digit-recognizer --restart unless-stopped -p 80:5000 digit-recognizer
```

Verify it is running:
```bash
docker ps
curl http://localhost/health
```

Open `http://<EC2_PUBLIC_IP>` in your browser!

## 5. Alternative: Run Directly with Gunicorn
```bash
sudo apt-get update
sudo apt-get install -y python3-venv python3-pip git
git clone <YOUR_REPO_URL>
cd christmas_digit_recognizer
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
gunicorn --bind 0.0.0.0:8000 --workers 1 --threads 2 --timeout 120 app:app
```
For production without Docker, put Nginx in front of port `8000` (forwarding port `80` to `127.0.0.1:8000`) and run Gunicorn via a `systemd` service.
