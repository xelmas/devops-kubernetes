# 1.9 Ping Pong App

First I created an express app with a counter that is accessible from port 3000 by default.

## Build the new image

Building the image:
`docker build -t pingpong:v1.9.1 .`

## Push to Hub

1. `docker tag pingpong:v1.9.1 einsteinium1/pingpong:v1.9.1`
2. `docker push einsteinium1/pingpong:v1.9.1`

## Create manifests

Created `deployment.yaml` and `service.yaml` under `pingpong/manifests`. Uses shared `ingress.yaml` from `log_output/manifests` that is updated to include now:

```yaml
- path: /pingpong
  pathType: Prefix
  backend:
    service:
      name: pingpong-svc
      port:
        number: 2345
```

## Apply manifests

`kubectl apply -f manifests`
`kubectl apply -f log_output/manifests/ingress.yaml`

## Check that all works

Delete todo app ingress with command: `kubectl delete ingress todo-app-ingress` to not interfere with this exercise.

- Accessing `localhost:8081/` gives the timestamp and random string.
- Accessing `localhost:8081/pingpong` returns pong with increasing counter.

# 1.11 Persisting data

Modified the pingpong and log_response apps to write and read the pingpong.txt file.

Building new images:

`docker build -t pingpong:v1.11 .`

`docker build -t log-response:v1.11.1 .`

## Push to Hub

1. `docker tag pingpong:v1.11 einsteinium1/pingpong:v1.11`
2. `docker push einsteinium1/pingpong:v1.11`

3. `docker tag log-response:v1.11.1 einsteinium1/log-response:v1.11.1`
4. `docker push einsteinium1/log-response:v1.11.1`

## Apply manifests

- `kubectl apply -f pingpong/manifests/`
- `kubectl apply -f log_output/manifests/persistentvolume.yaml`
- `kubectl apply -f log_output/manifests/persistent-deployment.yaml`

## Check that all works

- Accessing `localhost:8081/pingpong` returns pong with increasing counter.
- Accessing `localhost:8081/` gives the timestamp, random string and the ping pong count.

```text
2026-12-16T13:07:19.162Z: dfc85fc0a6d0
Ping / Pongs: 4
```
