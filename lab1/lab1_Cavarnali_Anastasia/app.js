const http = require('http');

const products = [
    { id: 10, name: 'Laptop', category: 'electronics', price: 15000 },
    { id: 15, name: 'Mouse', category: 'electronics', price: 500 },
    { id: 21, name: 'Chair', category: 'furniture', price: 2500 },
    { id: 32, name: 'Table', category: 'furniture', price: 5000 }
];

const server = http.createServer((req, res) => {

    const url = new URL(
        req.url,
        `http://${req.headers.host}`
    );

    const parts = url.pathname.split('/');

    const currentDateTime = new Date().toLocaleString('ru-RU');

    console.log(`${req.method} | ${req.url} | ${currentDateTime}`);
    
    if (req.method === 'GET' && req.url === '/') {
        res.end('Welcome to my Node.js server!');
    }

    else if (req.method === 'GET' && req.url === '/about') {
        res.end('This is my first Node.js application.');
    }

    else if (req.method === 'GET' && req.url === '/student') {
        res.end('Name: Anastasia, Surname: Cavarnali, Group: IA2403');
    }

    else if (req.method === 'GET' && req.url === '/api/student') {

        const student = {
            name: 'Anastasia',
            surname: 'Cavarnali',
            group: 'IA2403',
            speciality: 'Applied Informatics'
        };

        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(student));
    }

    else if (req.method === 'GET' && req.url === '/time') {

        const currentTime = new Date().toLocaleString('ru-RU');

        res.end(`Current date and time: ${currentTime}`);
    }
    else if (req.method === 'GET' && req.url === '/api/courses') {

        const courses = [
            {
                name: 'HTML si CSS',
                teacher: 'Vișnevschi Vlada',
                credits: 4
            },
            {
                name: 'JavaScript',
                teacher: 'Nartea Nichita',
                credits: 4
            },
            { 
                name: 'Design-ul UI/UX',
                teacher: 'Vișnevschi Vlada',
                credits: 5
            }
        ];

        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(courses));
    }
    else if (req.method === 'GET' && req.url === '/hobby') {
        res.end('My hobby is photography.');
    }
    else if (
        req.method === 'GET' &&
        parts[1] === 'api' &&
        parts[2] === 'products' &&
        parts[3]
    ) {
    const id = Number(parts[3]);

    const product = products.find(
        product => product.id === id
    );

    if (!product) {
        res.statusCode = 404;
        res.end('Product not found');
        return;
    }

    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(product));
}

    else if (
        req.method === 'GET' &&
        url.pathname === '/api/products'
    ) {
        const category = url.searchParams.get('category');
        const maxPriceParam = url.searchParams.get('maxPrice');

        if (category && maxPriceParam) {

            const maxPrice = Number(maxPriceParam);

            const result = products.filter(
                product =>
                    product.category === category &&
                    product.price <= maxPrice
            );

            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(result));
        }

        else if (category) {

            const result = products.filter(
                product => product.category === category
            );

            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(result));
        }
    
        else if (maxPriceParam) {

            const maxPrice = Number(maxPriceParam);

            const result = products.filter(
                product => product.price <= maxPrice
            );

            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(result));
        }

        else {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(products));
        }
}
    else {
        res.statusCode = 404;
        res.end('404 - Page not found');
    }
});

server.listen(3000, () => {
    console.log('Server is running at http://localhost:3000');
});