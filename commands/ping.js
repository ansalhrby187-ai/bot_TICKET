const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'ping',
    description: 'فحص سرعة البوت',
    async execute(message, args, client) {
        const msg = await message.reply('🏓 جاري الفحص...');
        
        const ping = msg.createdTimestamp - message.createdTimestamp;
        const apiPing = Math.round(client.ws.ping);

        const embed = new EmbedBuilder()
            .setColor('#00FFEB')
            .setTitle('🏓 Pong!')
            .addFields(
                { name: '📡 Bot Latency', value: `${ping}ms`, inline: true },
                { name: '🌐 API Latency', value: `${apiPing}ms`, inline: true }
            )
            .setFooter({ text: 'Ping Command' })
            .setTimestamp();

        msg.edit({ content: null, embeds: [embed] });
    },
};
