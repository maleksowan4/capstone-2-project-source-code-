// Intelligent Constellation Network JS

class NeuralNetwork {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d', { alpha: false }); // Optimize by making canvas opaque if possible, but we need transparent bg
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.mouse = { x: null, y: null, radius: 150 };
        this.connectionDistance = 120;
        this.particleCount = 80;
        this.colors = ['#3B82F6', '#8B5CF6', '#10B981', '#0EA5E9']; // Tailwind primary colors
        
        this.init();
        this.animate();
        this.handleResize();
        this.handleMouse();
    }

    init() {
        this.resize();
        this.createParticles();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    handleResize() {
        window.addEventListener('resize', () => {
            this.resize();
            this.createParticles(); // Re-distribute on huge resizes
        });
    }

    handleMouse() {
        window.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;
        });

        window.addEventListener('mouseout', () => {
            this.mouse.x = undefined;
            this.mouse.y = undefined;
        });
    }

    createParticles() {
        this.particles = [];
        const area = this.canvas.width * this.canvas.height;
        this.particleCount = Math.min(Math.floor(area / 15000), 120); // Responsive count

        for (let i = 0; i < this.particleCount; i++) {
            const size = Math.random() * 2 + 1;
            const x = Math.random() * (this.canvas.width - size * 2) + size;
            const y = Math.random() * (this.canvas.height - size * 2) + size;
            const dx = (Math.random() - 0.5) * 0.5;
            const dy = (Math.random() - 0.5) * 0.5;
            const color = this.colors[Math.floor(Math.random() * this.colors.length)];
            
            this.particles.push(new Particle(this, x, y, dx, dy, size, color));
        }
    }

    animate() {
        requestAnimationFrame(this.animate.bind(this));
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Update and draw particles
        for (let i = 0; i < this.particles.length; i++) {
            this.particles[i].update();
        }

        this.connectParticles();
    }

    connectParticles() {
        for (let a = 0; a < this.particles.length; a++) {
            for (let b = a; b < this.particles.length; b++) {
                const dx = this.particles[a].x - this.particles[b].x;
                const dy = this.particles[a].y - this.particles[b].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < this.connectionDistance) {
                    const opacity = 1 - (distance / this.connectionDistance);
                    this.ctx.strokeStyle = `rgba(148, 163, 184, ${opacity * 0.3})`; // Slate 400 with dynamic opacity
                    this.ctx.lineWidth = 1;
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[a].x, this.particles[a].y);
                    this.ctx.lineTo(this.particles[b].x, this.particles[b].y);
                    this.ctx.stroke();
                }
            }
        }
    }
}

class Particle {
    constructor(network, x, y, dx, dy, size, color) {
        this.network = network;
        this.x = x;
        this.y = y;
        this.baseX = x;
        this.baseY = y;
        this.dx = dx;
        this.dy = dy;
        this.size = size;
        this.color = color;
        this.density = (Math.random() * 30) + 1;
    }

    draw() {
        this.network.ctx.beginPath();
        this.network.ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        this.network.ctx.fillStyle = this.color;
        this.network.ctx.fill();
        
        // Soft glowing halo
        this.network.ctx.shadowBlur = 10;
        this.network.ctx.shadowColor = this.color;
        this.network.ctx.shadowBlur = 0; // Reset for performance on connecting lines
    }

    update() {
        // Bounce off edges
        if (this.x > this.network.canvas.width || this.x < 0) this.dx = -this.dx;
        if (this.y > this.network.canvas.height || this.y < 0) this.dy = -this.dy;

        // Interactive mouse pushing effect
        if (this.network.mouse.x !== undefined && this.network.mouse.y !== undefined) {
            let dx = this.network.mouse.x - this.x;
            let dy = this.network.mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            
            // Mouse Repel Force
            if (distance < this.network.mouse.radius) {
                const forceDirectionX = dx / distance;
                const forceDirectionY = dy / distance;
                const force = (this.network.mouse.radius - distance) / this.network.mouse.radius;
                const directionX = forceDirectionX * force * this.density;
                const directionY = forceDirectionY * force * this.density;
                
                // Repel (opposite direction of mouse)
                this.x -= directionX * 0.1;
                this.y -= directionY * 0.1;
            } else {
                // Gently return to natural drift path if not affected by mouse
                if (this.x !== this.baseX) {
                    let dx = this.x - this.baseX;
                    this.x -= dx / 100; // Slow return
                }
                if (this.y !== this.baseY) {
                    let dy = this.y - this.baseY;
                    this.y -= dy / 100;
                }
            }
        }

        // Natural movement
        this.baseX += this.dx;
        this.baseY += this.dy;
        
        // If no mouse interaction, sync visual position with base path
        if (!this.network.mouse.x) {
            this.x = this.baseX;
            this.y = this.baseY;
        }

        this.draw();
    }
}

// Initialize on DOM Load
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('heroNetworkCanvas');
    if (canvas) {
        new NeuralNetwork(canvas);
    }
});
