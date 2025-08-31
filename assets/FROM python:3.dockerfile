FROM python:3.11-slim

# Install system dependencies for Manim, ffmpeg, and PyQt
RUN apt-get update && \
    apt-get install -y \
        ffmpeg \
        libcairo2-dev \
        pkg-config \
        python3-pyqt5 \
        libpango1.0-dev \
        fonts-dejavu \
        fonts-liberation \
        fonts-freefont-ttf \
        libgl1-mesa-glx \
        libglib2.0-0 \
        libsm6 \
        libxext6 \
        libxrender-dev \
        && rm -rf /var/lib/apt/lists/*

# Upgrade pip
RUN pip install --upgrade pip

# Install Manim
RUN pip install manim

WORKDIR /workspace

CMD ["bash"]