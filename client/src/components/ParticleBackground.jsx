import React, { useEffect, useRef } from 'react';

export default function ParticleBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Mouse coordinates
    const mouse = {
      x: null,
      y: null,
      radius: 120
    };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    // Color palette for Choconana theme
    const colors = [
      { r: 74, g: 44, b: 17, a: 0.35, type: 'choco' },    // Milk Choco
      { r: 59, g: 30, b: 19, a: 0.45, type: 'darkChoco' },// Dark Belgian Choco
      { r: 245, g: 158, b: 11, a: 0.5, type: 'banana' },  // Golden Banana
      { r: 253, g: 224, b: 71, a: 0.6, type: 'sparkle' }, // Bright Banana Yellow
      { r: 217, g: 119, b: 6, a: 0.35, type: 'caramel' }  // Warm Caramel
    ];

    // Initialize particle pool
    const particleCount = Math.min(Math.floor(window.innerWidth / 20), 65);
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
      const colorObj = colors[Math.floor(Math.random() * colors.length)];
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 4 + 2,
        baseRadius: Math.random() * 4 + 2,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() * -0.6) - 0.2, // slight upward float like aroma
        color: colorObj,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.02,
        shape: Math.random() > 0.4 ? 'circle' : 'bean'
      });
    }

    // Animation Loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        // Move particle
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;

        // Wrap around boundaries
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;

        // Mouse interaction (repel gently)
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            const angle = Math.atan2(dy, dx);
            p.x -= Math.cos(angle) * force * 3;
            p.y -= Math.sin(angle) * force * 3;
          }
        }

        // Draw particle
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        const { r, g, b, a } = p.color;
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a})`;

        if (p.shape === 'bean') {
          // Cocoa bean / oval banana slice shape
          ctx.beginPath();
          ctx.ellipse(0, 0, p.radius * 1.5, p.radius * 0.85, 0, 0, Math.PI * 2);
          ctx.fill();

          // Highlight line inside bean
          ctx.strokeStyle = `rgba(255, 255, 255, ${a * 0.4})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-p.radius * 0.8, 0);
          ctx.lineTo(p.radius * 0.8, 0);
          ctx.stroke();
        } else {
          // Circular sprinkle or droplet
          ctx.beginPath();
          ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-75"
    />
  );
}
