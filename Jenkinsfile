
pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo 'GitHub repository checked out successfully!'
            }
        }

        stage('Check Node.js') {
            steps {
                sh 'node --version'
                sh 'npm --version'
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Build React Project') {
            steps {
                sh 'npm run build'
            }
        }
    }

    post {
        success {
            echo 'Portfolio build completed successfully!'
        }
        failure {
            echo 'Portfolio pipeline failed. Check the console output.'
        }
    }
}
