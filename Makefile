# Makefile
include makefile_docker_compose.mk

PORT ?= 8000
# Продакшен: ssh-хост с Caddy (см. README, «Продакшен: бастион + Caddy»)
BASTION ?= asmo-bastion

.PHONY: help run deploy-bastion deploy-bastion-caddy

help:
	@echo "tinyfins — детский аквариум"
	@echo "  make run       локальный сервер без докера: http://localhost:$(PORT)"
	@echo "  make d(eploy)  git pull + пересборка контейнера"
	@echo "  make r         recreate: build + stop + up (контейнер на 127.0.0.1:8140)"
	@echo "  make l(ogs)    логи контейнера"
	@echo "  make deploy-bastion        продакшен: rsync статики на $(BASTION) (Caddy)"
	@echo "  make deploy-bastion-caddy  продакшен: обновить конфиг Caddy на $(BASTION)"

run:
	@echo "Аквариум: http://localhost:$(PORT)  (Ctrl+C — остановить)"
	python3 serve.py $(PORT)

# Продакшен: статика на бастион. Путь на сервере записан жёстко, без переменной:
# пустая переменная не должна направить `rsync --delete` в корень сервера.
# Caddy перечитывать не нужно — он отдаёт файлы с диска.
deploy-bastion:
	rsync -a --delete --chown=root:root --chmod=D755,F644 index.html css js $(BASTION):/var/www/tinyfins/
	ssh $(BASTION) "echo 'commit: $$(git rev-parse --short HEAD)' > /var/www/tinyfins/.deployed"
	@echo "Развёрнуто: https://tinyfins.asmo.su ($$(git rev-parse --short HEAD))"

# Продакшен: конфиг Caddy. Проверяется на сервере до подмены; reload без простоя.
deploy-bastion-caddy:
	scp deploy/bastion/Caddyfile $(BASTION):/etc/caddy/Caddyfile.new
	ssh $(BASTION) "caddy validate --config /etc/caddy/Caddyfile.new --adapter caddyfile && mv /etc/caddy/Caddyfile.new /etc/caddy/Caddyfile && systemctl reload caddy"
