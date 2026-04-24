document.addEventListener('DOMContentLoaded', function() {
    Promise.all([
        fetch('/vocab').then(response => response.json()),
        fetch('/embed').then(response => response.json())
    ])
    .then(([vocabData, embedData]) => {
        const container = document.getElementById('vocab-container');
        // Sort by index
        const sortedEntries = Object.entries(vocabData).sort((a, b) => a[1] - b[1]);
        sortedEntries.forEach(([char, index]) => {
            const vector = embedData[index];
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <span class="char">${char === ' ' ? 'space' : char}</span>
                <span class="arrow">→</span>
                <span class="index">${index}</span>
                <span class="arrow">→</span>
                <span class="vector">[${vector[0].toFixed(2)}, ${vector[1].toFixed(2)}]</span>
            `;
            container.appendChild(card);
        });

        // Create scatter plot
        const ctx = document.getElementById('embeddingsChart').getContext('2d');
        const data = sortedEntries.map(([char, index]) => ({
            x: embedData[index][0],
            y: embedData[index][1],
            label: char === ' ' ? 'space' : char
        }));
        new Chart(ctx, {
            type: 'scatter',
            data: {
                datasets: [{
                    label: 'Embeddings',
                    data: data,
                    backgroundColor: 'rgba(75, 192, 192, 0.6)',
                    borderColor: 'rgba(75, 192, 192, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                scales: {
                    x: {
                        type: 'linear',
                        position: 'bottom'
                    },
                    y: {
                        type: 'linear'
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.raw.label}: (${context.parsed.x.toFixed(2)}, ${context.parsed.y.toFixed(2)})`;
                            }
                        }
                    }
                }
            }
        });
    })
    .catch(error => {
        console.error('Error fetching data:', error);
        document.getElementById('vocab-container').innerHTML = '<p>Error loading data.</p>';
    });
});