<!DOCTYPE html>
<html>
<head>
    <title>Pac-Man HTML</title>
    <style>
        body { background: black; margin: 0; display: flex; justify-content: center; align-items: center; height: 100vh; }
        canvas { border: 2px solid blue; }
        #score { position: absolute; top: 10px; left: 10px; color: white; font-family: Arial; font-size: 20px; }
    </style>
</head>
<body>
    <div id="score">Pontos: 0</div>
    <canvas id="game" width="560" height="620"></canvas>

    <script>
        const canvas = document.getElementById("game");
        const ctx = canvas.getContext("2d");
        const TILE_SIZE = 20;
        const FPS = 60;

        // Cores
        const PRETO = "#000";
        const AZUL = "#1919a6";
        const AMARELO = "#ff0";
        const VERMELHO = "#f00";
        const ROSA = "#ffb8ff";
        const CIANO = "#0ff";
        const LARANJA = "#ffb852";
        const BRANCO = "#fff";

        // Labirinto (mesmo do Python)
        const LABIRINTO = [
            "############################",
            "#............##............#",
            "#.####.#####.##.#####.####.#",
            "#o####.#####.##.#####.####o#",
            "#.####.#####.##.#####.####.#",
            "#..........................#",
            "#.####.##.########.##.####.#",
            "#.####.##.########.##.####.#",
            "#......##....##....##......#",
            "######.##### ## #####.######",
            "######.##### ## #####.######",
            "######.##          ##.######",
            "######.## ###  ### ##.######",
            "######.## #      # ##.######",
            "      .   #      #   .      ",
            "######.## #      # ##.######",
            "######.## ######## ##.######",
            "######.##          ##.######",
            "######.## ######## ##.######",
            "######.## ######## ##.######",
            "#............##............#",
            "#.####.#####.##.#####.####.#",
            "#.####.#####.##.#####.####.#",
            "#o..##.......  .......##..o#",
            "###.##.##.########.##.##.###",
            "###.##.##.########.##.##.###",
            "#......##....##....##......#",
            "#.##########.##.##########.#",
            "#.##########.##.##########.#",
            "#..........................#",
            "############################"
        ];

        let pontuacao = 0;
        let game_over = false;
        let vitoria = false;

        // Pac-Man
        const pacman = {
            x: 14, y: 23,
            dir: { x: 0, y: 0 },
            prox_dir: { x: 0, y: 0 },
            vel: 2,
            boca_angulo: 45,
            boca_abrindo: true,

            mover() {
                if (this.prox_dir.x !== 0 || this.prox_dir.y !== 0) {
                    const nova_x = this.x + this.prox_dir.x;
                    const nova_y = this.y + this.prox_dir.y;
                    if (this.pode_mover(nova_x, nova_y)) {
                        this.dir = { ...this.prox_dir };
                        this.prox_dir = { x: 0, y: 0 };
                    }
                }

                if (this.dir.x !== 0 || this.dir.y !== 0) {
                    const nova_x = this.x + this.dir.x * this.vel / FPS;
                    const nova_y = this.y + this.dir.y * this.vel / FPS;
                    if (this.pode_mover(nova_x, nova_y)) {
                        this.x = nova_x;
                        this.y = nova_y;
                    } else {
                        this.dir = { x: 0, y: 0 };
                    }
                }

                // Animação da boca
                if (this.boca_abrindo) {
                    this.boca_angulo += 5;
                    if (this.boca_angulo >= 45) this.boca_abrindo = false;
                } else {
                    this.boca_angulo -= 5;
                    if (this.boca_angulo <= 10) this.boca_abrindo = true;
                }
            },

            pode_mover(x, y) {
                const col = Math.floor(x);
                const lin = Math.floor(y);
                if (lin >= 0 && lin < LABIRINTO.length && col >= 0 && col < LABIRINTO[0].length) {
                    return LABIRINTO[lin][col] !== '#';
                }
                return false;
            },

            comer() {
                const col = Math.floor(this.x);
                const lin = Math.floor(this.y);
                if (lin >= 0 && lin < LABIRINTO.length && col >= 0 && col < LABIRINTO[0].length) {
                    if (LABIRINTO[lin][col] === '.') {
                        LABIRINTO[lin] = LABIRINTO[lin].substring(0, col) + ' ' + LABIRINTO[lin].substring(col + 1);
                        return 10;
                    } else if (LABIRINTO[lin][col] === 'o') {
                        LABIRINTO[lin] = LABIRINTO[lin].substring(0, col) + ' ' + LABIRINTO[lin].substring(col + 1);
                        return 50;
                    }
                }
                return 0;
            },

            desenhar() {
                const centro_x = this.x * TILE_SIZE + TILE_SIZE / 2;
                const centro_y = this.y * TILE_SIZE + TILE_SIZE / 2;
                const raio = TILE_SIZE / 2 - 2;

                ctx.fillStyle = AMARELO;
                ctx.beginPath();
                ctx.arc(centro_x, centro_y, raio, 0, 2 * Math.PI);
                ctx.fill();

                if (this.dir.x !== 0 || this.dir.y !== 0) {
                    let start_angulo, end_angulo;
                    if (this.dir.x === -1) { // esquerda
                        start_angulo = (180 - this.boca_angulo) * Math.PI / 180;
                        end_angulo = (180 + this.boca_angulo) * Math.PI / 180;
                    } else if (this.dir.x === 1) { // direita
                        start_angulo = -this.boca_angulo * Math.PI / 180;
                        end_angulo = this.boca_angulo * Math.PI / 180;
                    } else if (this.dir.y === -1) { // cima
                        start_angulo = (270 - this.boca_angulo) * Math.PI / 180;
                        end_angulo = (270 + this.boca_angulo) * Math.PI / 180;
                    } else if (this.dir.y === 1) { // baixo
                        start_angulo = (90 - this.boca_angulo) * Math.PI / 180;
                        end_angulo = (90 + this.boca_angulo) * Math.PI / 180;
                    }

                    ctx.fillStyle = PRETO;
                    ctx.beginPath();
                    ctx.moveTo(centro_x, centro_y);
                    ctx.arc(centro_x, centro_y, raio, start_angulo, end_angulo);
                    ctx.closePath();
                    ctx.fill();
                }
            }
        };

        // Fantasma
        class Fantasma {
            constructor(x, y, cor, nome) {
                this.x = x;
                this.y = y;
                this.cor = cor;
                this.nome = nome;
                this.dir = this.getRandomDir();
                this.vel = 1.8;
            }

            getRandomDir() {
                const dirs = [{x:1,y:0}, {x:-1,y:0}, {x:0,y:1}, {x:0,y:-1}];
                return dirs[Math.floor(Math.random() * dirs.length)];
            }

            mover() {
                if (Math.random() < 0.02) {
                    const possiveis = [];
                    for (let dir of [{x:1,y:0}, {x:-1,y:0}, {x:0,y:1}, {x:0,y:-1}]) {
                        const nova_x = this.x + dir.x;
                        const nova_y = this.y + dir.y;
                        if (this.pode_mover(nova_x, nova_y)) {
                            possiveis.push(dir);
                        }
                    }
                    if (possiveis.length > 0) {
                        this.dir = possiveis[Math.floor(Math.random() * possiveis.length)];
                    }
                }

                let nova_x = this.x + this.dir.x * this.vel / FPS;
                let nova_y = this.y + this.dir.y * this.vel / FPS;

                if (this.pode_mover(nova_x, nova_y)) {
                    this.x = nova_x;
                    this.y = nova_y;
                } else {
                    const possiveis = [];
                    for (let dir of [{x:1,y:0}, {x:-1,y:0}, {x:0,y:1}, {x:0,y:-1}]) {
                        const nova_x = this.x + dir.x;
                        const nova_y = this.y + dir.y;
                        if (this.pode_mover(nova_x, nova_y)) {
                            possiveis.push(dir);
                        }
                    }
                    if (possiveis.length > 0) {
                        this.dir = possiveis[Math.floor(Math.random() * possiveis.length)];
                    }
                }
            }

            pode_mover(x, y) {
                const col = Math.floor(x);
                const lin = Math.floor(y);
                if (lin >= 0 && lin < LABIRINTO.length && col >= 0 && col < LABIRINTO[0].length) {
                    return LABIRINTO[lin][col] !== '#';
                }
                return false;
            }

            desenhar() {
                const centro_x = this.x * TILE_SIZE + TILE_SIZE / 2;
                const centro_y = this.y * TILE_SIZE + TILE_SIZE / 2;
                const raio = TILE_SIZE / 2 - 2;

                ctx.fillStyle = this.cor;
                ctx.beginPath();
                ctx.arc(centro_x, centro_y, raio, 0, 2 * Math.PI);
                ctx.fill();

                // Olhos
                ctx.fillStyle = BRANCO;
                ctx.beginPath();
                ctx.arc(centro_x - 3, centro_y - 3, 3, 0, 2 * Math.PI);
                ctx.arc(centro_x + 3, centro_y - 3, 3, 0, 2 * Math.PI);
                ctx.fill();

                ctx.fillStyle = PRETO;
                ctx.beginPath();
                ctx.arc(centro_x - 3, centro_y - 3, 1, 0, 2 * Math.PI);
                ctx.arc(centro_x + 3, centro_y - 3, 1, 0, 2 * Math.PI);
                ctx.fill();
            }

            colidindo_com(pacman) {
                const dx = Math.abs(this.x - pacman.x);
                const dy = Math.abs(this.y - pacman.y);
                return dx < 0.7 && dy < 0.7;
            }
        }

        const fantasmas = [
            new Fantasma(14, 11, VERMELHO, "Blinky"),
            new Fantasma(12, 14, ROSA, "Pinky"),
            new Fantasma(14, 14, CIANO, "Inky"),
            new Fantasma(16, 14, LARANJA, "Clyde")
        ];

        // Controle do teclado
        document.addEventListener("keydown", (e) => {
            if (e.key === "ArrowLeft") pacman.prox_dir = { x: -1, y: 0 };
            if (e.key === "ArrowRight") pacman.prox_dir = { x: 1, y: 0 };
            if (e.key === "ArrowUp") pacman.prox_dir = { x: 0, y: -1 };
            if (e.key === "ArrowDown") pacman.prox_dir = { x: 0, y: 1 };
        });

        // Loop do jogo
        function gameLoop() {
            if (!game_over && !vitoria) {
                pacman.mover();
                for (let f of fantasmas) f.mover();

                const pontos = pacman.comer();
                if (pontos > 0) {
                    pontuacao += pontos;
                    document.getElementById("score").innerText = `Pontos: ${pontuacao}`;
                    // Verifica vitória
                    let restam = 0;
                    for (let linha of LABIRINTO) restam += (linha.match(/\./g) || []).length + (linha.match(/o/g) || []).length;
                    if (restam === 0) vitoria = true;
                }

                for (let f of fantasmas) {
                    if (f.colidindo_com(pacman)) {
                        game_over = true;
                    }
                }
            }

            // Render
            ctx.fillStyle = PRETO;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Desenha labirinto
            for (let lin = 0; lin < LABIRINTO.length; lin++) {
                for (let col = 0; col < LABIRINTO[lin].length; col++) {
                    const x = col * TILE_SIZE;
                    const y = lin * TILE_SIZE;
                    if (LABIRINTO[lin][col] === '#') {
                        ctx.fillStyle = AZUL;
                        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                    } else if (LABIRINTO[lin][col] === '.') {
                        ctx.fillStyle = BRANCO;
                        ctx.beginPath();
                        ctx.arc(x + TILE_SIZE/2, y + TILE_SIZE/2, 2, 0, 2*Math.PI);
                        ctx.fill();
                    } else if (LABIRINTO[lin][col] === 'o') {
                        ctx.fillStyle = BRANCO;
                        ctx.beginPath();
                        ctx.arc(x + TILE_SIZE/2, y + TILE_SIZE/2, 5, 0, 2*Math.PI);
                        ctx.fill();
                    }
                }
            }

            pacman.desenhar();
            for (let f of fantasmas) f.desenhar();

            if (game_over) {
                ctx.fillStyle = "red";
                ctx.font = "40px Arial";
                ctx.fillText("GAME OVER", canvas.width/2 - 100, canvas.height/2);
            } else if (vitoria) {
                ctx.fillStyle = "yellow";
                ctx.font = "40px Arial";
                ctx.fillText("VOCÊ VENCEU!", canvas.width/2 - 120, canvas.height/2);
            }

            requestAnimationFrame(gameLoop);
        }

        gameLoop();
    </script>
</body>
</html>