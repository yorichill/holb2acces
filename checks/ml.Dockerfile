# Image du correcteur Python / ML.  Construction : npm run checker:build
FROM python:3.12-slim
RUN pip install --no-cache-dir "numpy>=1.26,<3" "matplotlib>=3.8" "tensorflow-cpu>=2.16" "pycodestyle>=2.11"
RUN useradd -m student
USER student
