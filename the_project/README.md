# 1.2 Todo app server

The server is a simple express app that is implemented by following the [Fullstack part 3 material](https://fullstackopen.com/osa3/node_js_ja_express#yksinkertainen-web-palvelin).

The server can be started by commands:

- using default port 3001: `npm start`
- using speficied port: `PORT=<port_number> node index.js`

## Create Kubernetes cluster and set context

First I removed the old cluster with command `k3d cluster delete`.

1. `k3d cluster create -a 2`
2. `kubectl config use-context k3d-k3s-default`

to stop and start run `k3d cluster <stop/start>`.

## Build image

`docker build -t todo-app-server:v1 .`

I tested that the image works and prints (Server started in port NNNN) locally using commands:

- `docker run --rm -e PORT=4000 -p 4000:4000 todo-app-server:v1`
- `docker run --rm -p 3001:3001 todo-app-server:v1`

## Push to Hub

1. `docker login`
2. `docker tag todo-app-server:v1 einsteinium1/todo-app:v1`
3. `docker push einsteinium1/todo-app:v1`

## Create deployments

`kubectl create deployment todo-app-dep --image=einsteinium1/todo-app:v1`

## Check logs

1. `kubectl get pods`
2. `kubectl logs -f <pod>`

Logs printed "Server started in port 3001".

# 1.4 Declarative approach

Delete the existing deployment:

`kubectl delete deployment todo-app-dep`

And then apply the deployment:

`kubectl apply -f manifests/deployment.yaml`

Checked that everything still works using commands under "Check logs".

# 1.5 Port Forwarding

First I checked if the cluster is running:
`kubectl get nodes`

it was not, so I started it using command `k3d cluster start`.

Now `kubectl get nodes` shows the k3d cluster is Ready.

## Update the app

Added the GET request to send a response containing html page with a header "Todo App".

## Build the new image

Building the image again with the new tag:
`docker build -t todo-app-server:v1.5 .`

## Push to Hub

1. `docker login`
2. `docker tag todo-app-server:v1.5 einsteinium1/todo-app:v1.5`
3. `docker push einsteinium1/todo-app:v1.5`

## Apply the manifest

And then apply the deployment:

`kubectl apply -f manifests/deployment.yaml`

## Check port-forward works

get name: `kubectl get po`

forward: `kubectl port-forward <name> 3003:3001`

http://localhost:3003 shows the html page with a header "Todo App" as expected.

# 1.6 NodePort Service

First I deleted the cluster with `k3d cluster delete`.

Then I created a new one: `k3d cluster create --port 8082:30080@agent:0 -p 8081:80@loadbalancer --agents 2`

Then apply both:

- `kubectl apply -f manifests/deployment.yaml`
- `kubectl apply -f manifests/service.yaml`

## Check that all works

http://localhost:8082 shows the html page with a header "Todo App" as expected.

# 1.8 Use Ingress

At first I deleted the ingress.yaml from Log output to not interfere with this exercise. Inside the log_output folder: `kubectl delete -f manifests/ingress.yaml`.

I also have removed the old NodePort service: `kubectl delete -f manifests/service.yaml`

Then added new `ingress.yaml` file similar to log_output (exercise 1.7) and replaced `service.yaml` to use ClusterIP instead of NodePort.

## Apply manifests

`kubectl apply -f manifests/`

## Check that all works

`kubectl get svc,ing`

http://localhost:8081 shows the html page with a header "Todo App" as expected.

# 1.12 Adding picture

Modified the app to fetch and save an image. Requests within 10 minutes get that cached image, the first request after expiry still receives the old image while the app saves a replacement and subsequent requests receive the replacemenet.

Created a new PV for todo-app-claim:

`docker exec k3d-k3s-default-agent-0 mkdir -p /tmp/todo-app`

Added `persistent-deployment.yaml`, `persistentvolume.yaml` and `persistenvolumeclaim.yaml` for the project.

Building the image and pushing to Hub:

1. `docker build -t todo-app:v1.12.2 .`
2. `docker tag todo-app:v1.12.2 einsteinium1/todo-app:v1.12.2`
3. `docker push einsteinium1/todo-app:v1.12.2`

At first I deleted the ingress.yaml from Log output to not interfere with this exercise. Inside the log_output folder: `kubectl delete -f manifests/ingress.yaml`.

## Apply manifests

`kubectl apply -f manifests/persistent-deployment.yaml`
`kubectl apply -f manifests/persistentvolume.yaml`
`kubectl apply -f manifests/persistentvolumeclaim.yaml`
`kubectl apply -f manifests/ingress.yaml`

## Check that all works

http://localhost:8081 shows the html page with a header "Todo App" and a random picture that is refreshed after 10 minutes.

# 1.13 Add Functionalities

Split the frontend code to separate Public folder that contains app.js, index.html and styles.css.

Building the image and pushing to Hub:

1. `docker build -t todo-app:v1.13 .`
2. `docker tag todo-app:v1.13 einsteinium1/todo-app:v1.13`
3. `docker push einsteinium1/todo-app:v1.13`

Update and apply manifest:

`kubectl apply -f manifests/persistent-deployment.yaml`

## Check that all works

http://localhost:8081 shows the html page with a header "Todo App", a random picture, an input field and a button to add a new item, and the list of hardcoded items.

# 2.2 Add todo-backend service

Renamed previous `server` folder to `todo-app` that serves the frontend and created new `todo-backend` folder to handle the fetching and creating new todos.

deleted the previous manifests: `kubectl delete -f the_project/manifests`

Update and create manifests:

- update `ingress.yaml` to include /todos.
- renamed `persisten-deployment.yaml` to `todo-app-persistent-deployment.yaml`
- renamed `service.yaml` to `todo-app-service.yaml`
- create `todo-backend-service.yaml`
- create `todo-backend-deployment.yaml`

Build images and push to Hub

1. `docker build -t todo-app:v2.2 .`
2. `docker tag todo-app:v2.2 einsteinium1/todo-app:v2.2`
3. `docker push einsteinium1/todo-app:v2.2`

4. `docker build -t todo-backend:v2.2.2 .`
5. `docker tag todo-backend:v2.2.1 einsteinium1/todo-backend:v2.2.2`
6. `docker push einsteinium1/todo-backend:v2.2.2`

Apply manifests: `kubectl apply -f manifests`

## Check that all works

- `http://localhost:8081` shows the hardcoded todos at launch and new todo can be added using the button.
- `http://localhost:8081/todos` shows the current todos.

# 2.4 Separate namespace

At first created the new namespace using command: `kubectl create namespace project`

Stop old deployments so nothing is using the claim:
`kubectl scale deployment todo-app-dep todo-backend-dep -n default --replicas=0`

1. delete the old PVC: `kubectl delete pvc todo-app-claim -n default`
2. and ensure its deleted: `kubectl get pvc todo-app-claim -n default`
3. then then delete old pv: `kubectl delete pv todo-app-pv`

Namespace `exercises` added to all yaml files other than `persistentvolume.yaml`.

Apply manifests: `kubectl apply -f manifests`

## Check that all works

- `http://localhost:8081` shows the hardcoded todos at launch and new todo can be added using the button.
- `http://localhost:8081/todos` shows the current todos.

Now todo-app-dep and todo-backend-dep are under namespace `project`:

`kubectl get pods -n project`
