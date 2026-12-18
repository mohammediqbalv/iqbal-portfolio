
pipeline {
    agent any

    environment {
        PATH = "/usr/local/bin:/opt/homebrew/bin:${env.PATH}"
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'Repository checked out successfully!'
            }
        }

        stage('Check Node.js') {
            steps {
                sh 'which node'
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
            echo 'Portfolio pipeline failed!'
        }
    }
}
