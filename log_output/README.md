# 1.1 Commands

# Create Kubernetes cluster and set context

1. `k3d cluster create -a 2`
2. `kubectl config use-context k3d-k3s-default`

to stop and start run `k3d cluster <stop/start>` or to delete `k3d cluster delete`

## Build image

`docker build -t log-output .`

## Push to Hub

1. `docker login`
2. `docker tag log-output einsteinium1/log-output`
3. `docker push einsteinium1/log-output`

## Create deployments

`kubectl create deployment logger-dep --image=einsteinium1/log-output`

## Check logs

1. `kubectl get pods`
2. `kubectl logs -f <pod>`

# 1.3 Declarative approach

First I checked that the old deployment does not exist:

`kubectl get deployments`

And then apply the deployment:

`kubectl apply -f manifests/deployment.yaml`

Checked that the logger still works using commands under "Check logs".

# 1.7 External access with Ingress

First I updated the logger to an express app.

## Build the new image

Building the image again with the new tag:
`docker build -t log-output:v1.7.1 .`

## Push to Hub

1. `docker login`
2. `docker tag log-output:v1.7.1 einsteinium1/log-output:v1.7.1`
3. `docker push einsteinium1/log-output:v1.7.1`

### Note

I made a mistake and actually forgot to install the express (using `npm install express`) so the first image with tag v:1.7 cannot be used. Instead I use v:1.7.1 to prevent any caching issues that could result from overwriting the tag 1.7.

Commands that helped debugging why the page (localhost:8081) gave 404 error:

- `kubectl describe ingress logger-ingress`
- `kubectl get svc logger-svc -o yaml`
- `kubectl get endpoints logger-svc`

The last one showed the logger Pod (logger-dep) was in `CrashLoopBackOff` so the logger-svc had no endpoints to send traffic to. Then I checked the logs to see why it crashed: `kubectl logs <logger-name> --previous`.

## Apply manifests

`kubectl apply -f manifests/`

## Check that all works

`kubectl get svc, ing`

Ingress is listening on port 80 and accessing localhost:8081 gives the timestamp and random string.

# 1.10 Split the Log output application into two different containers within a single pod

- Log_generator: creates a random string and writes timestamped lines to the shared file every five seconds.
- log_response: express app that reads that file and returns it contents on GET request.

## Build and push both images

Log-generator:

1. `docker build -t log-generator:v1.10 .`
2. `docker tag log-generator:v1.10 einsteinium1/log-generator:v1.10`
3. `docker push einsteinium1/log-generator:v1.10`

Log-response:

1. `docker build -t log-response:v1.10 .`
2. `docker tag log-response:v1.10 einsteinium1/log-response:v1.10`
3. `docker push einsteinium1/log-response:v1.10`

## Apply manifests

`kubectl apply -f manifests`

## Check that all works

Accessing localhost:8081 gives the timestamp and random string as plain text.
