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

# Chapter 3

# 2.1 Connecting pods

If I have understood the exercise correctly, we remove the persistent data and revert back to storing the count in memory instead. This will restart the counter when the pingpong pod restarts.

Updated files:

- `pingpong/manifests/deployment.yaml`
- `log_output/manifests/persistent-deployment.yaml`
- `log_output/manifests/ingress.yaml`

## Build and pushed new images for pingpong and log-response apps.

1. `docker build -t pingpong:v2.1 .`
2. `docker tag pingpong:v2.1 einsteinium1/pingpong:v2.1`
3. `docker push einsteinium1/pingpong:v2.1`

4. `docker build -t log-response:v2.1 .`
5. `docker tag log-response:v2.1 einsteinium1/log-response:v2.1`
6. `docker push einsteinium1/log-response:v2.1`

## Apply manifests:

- `kubectl delete -f the_project/manifests/ingress.yaml`
- `kubectl apply -f log_output/manifests/persistent-deployment.yaml`
- `kubectl apply -f log_output/manifests/ingress.yaml`
- `kubectl apply -f pingpong/manifests/deployment.yaml`

Left pingpong claim in place for now because there is no separate log-file PVC, so the log file still works.

## Check that all works

- Accessing `localhost:8081/` gives the timestamp, random string and the ping pong count 0.
- Accessing `localhost:8081/pingpong` returns pong 1.
- Accessing `localhost:8081/pingpong` returns pong 2.
- Accessing `localhost:8081/pings` returns 2.
- Accessing `localhost:8081/` gives the timestamp, random string and the ping pong count 2.

# 2.3 Separate namespaces

Release and recreate the pv:

- `kubectl delete pvc pingpong-claim -n default`

Deleting got stuck in "Terminating", because there were pods using it.

Debugged and fixed:

- `kubectl get deployments -A`
- `kubectl scale deployment logger-dep -n default --replicas=0`
- `kubectl scale deployment pingpong-dep -n default --replicas=0`

ensure its deleted: `kubectl get pvc pingpong-claim -n default`

and then delete old pv: `kubectl delete pv pingpong-pv`

Update and apply manifests:

Namespace `exercises` added to all yaml files other than `persistentvolume.yaml`

- `kubectl apply -f log_output/manifests`
- `kubectl apply -f pingpong/manifests`

Now delete old deployments and services from default:

- `kubectl delete deployment logger-dep pingpong-dep -n default`
- `kubectl delete service logger-svc pingpong-svc -n default`

## Check that all works

Now logger-dep and pingpong-dep are under namespace `exercises`:

`kubectl get pods -n exercises`

Functionality test:

- Accessing `localhost:8081/` gives the timestamp, random string and the ping pong count 0.
- Accessing `localhost:8081/pingpong` returns pong 1.
- Accessing `localhost:8081/pingpong` returns pong 2.
- Accessing `localhost:8081/pings` returns 2.
- Accessing `localhost:8081/` gives the timestamp, random string and the ping pong count 2.
