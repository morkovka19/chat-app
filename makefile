.PHONY: client server dev

client:
	cd client && bun dev

server:
	cd server && bun dev

# Запускает client и server параллельно
dev: client server
