const { EmbedBuilder } = require('discord.js');
const db = require('./database');

async function sendLog(message, title, description, color = '#00FFEB') {
    const guildId = message.guild.id;
    const logChannelId = db.get(`logChannel_${guildId}`);

    if (!logChannelId) return; // لا توجد قناة لوق

    try {
        const logChannel = await message.guild.channels.fetch(logChannelId);
        
        if (!logChannel) {
            db.set(`logChannel_${guildId}`, null);
            return;
        }

        const embed = new EmbedBuilder()
            .setColor(color)
            .setTitle(title)
            .setDescription(description)
            .setAuthor({ name: message.author.tag, iconURL: message.author.displayAvatarURL() })
            .setFooter({ text: 'Ticket Bot Logs' })
            .setTimestamp();

        await logChannel.send({ embeds: [embed] });
    } catch (error) {
        console.error('Error sending log:', error);
    }
}

module.exports = { sendLog };
