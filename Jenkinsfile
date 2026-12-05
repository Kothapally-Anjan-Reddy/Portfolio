pipeline {
  agent any

  options {
    timestamps()
    disableConcurrentBuilds()
  }

  environment {
    IMAGE_NAME = "anjan-reddy-portfolio"
    IMAGE_TAG  = "${env.BUILD_NUMBER}"
    GH_PAGES_BRANCH = "gh-pages"
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Install Dependencies') {
      steps {
        sh 'npm ci'
      }
    }

    stage('Typecheck & Lint') {
      steps {
        sh 'npm run lint'
      }
    }

    stage('Build Static Bundle') {
      steps {
        sh 'npm run build'
        sh 'test -f dist/index.html'
      }
    }

    stage('Docker Build & Smoke Test') {
      steps {
        sh '''
          docker build -t ${IMAGE_NAME}:${IMAGE_TAG} .
          CID=$(docker run -d -p 18080:80 ${IMAGE_NAME}:${IMAGE_TAG})
          sleep 2
          curl -fsS http://127.0.0.1:18080/ >/dev/null
          docker rm -f ${CID}
        '''
      }
    }

    stage('Deploy to GitHub Pages') {
      when {
        branch 'main'
      }
      steps {
        withCredentials([string(credentialsId: 'github-pages-token', variable: 'GH_TOKEN')]) {
          sh '''
            REPO_URL=$(git config --get remote.origin.url | sed "s#https://#https://x-access-token:${GH_TOKEN}@#")
            npx --yes gh-pages -d dist -b ${GH_PAGES_BRANCH} -r "${REPO_URL}" --dotfiles
          '''
        }
      }
    }
  }

  post {
    always {
      sh 'docker image rm -f ${IMAGE_NAME}:${IMAGE_TAG} >/dev/null 2>&1 || true'
      cleanWs(deleteDirs: true, notFailBuild: true)
    }
  }
}
