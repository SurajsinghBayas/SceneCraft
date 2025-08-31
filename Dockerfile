# Manim + ffmpeg Dockerfile
FROM python:3.11-slim

# Install system dependencies for Manim and ffmpeg
RUN apt-get update && \
    apt-get install -y ffmpeg libcairo2-dev pkg-config python3-pyqt5 libpango1.0-dev && \
    rm -rf /var/lib/apt/lists/*

# Install Manim
RUN pip install manim

WORKDIR /workspace

CMD ["bash"]
