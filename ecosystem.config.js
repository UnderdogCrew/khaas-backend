module.exports = {
    apps: [{
        name: 'khaas',
        script: '/opt/python_apis/khaas/.venv/bin/python',
        args: 'manage.py runserver 0.0.0.0:8003',
        instances: 1,
        autorestart: true,
        watch: true,
        max_memory_restart: '1G'
    }]
};