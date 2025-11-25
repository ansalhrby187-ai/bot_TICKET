const { EmbedBuilder } = require('discord.js');
const db = require('../database');

module.exports = {
    name: 'commands',
    description: 'عرض جميع الأوامر المخصصة',
    async execute(message, args, client) {
        const guildId = message.guild.id;
        const customCommands = db.get(`customCommands_${guildId}`) || {};

        const commandList = Object.keys(customCommands);

        if (commandList.length === 0) {
            return message.reply('❌ لا توجد أوامر مخصصة في هذا السرفر!\n\nاستخدم `-add cmd <اسم> <رد>` لإضافة أمر جديد.');
        }

        const embed = new EmbedBuilder()
            .setColor('#00FFEB')
            .setTitle('📝 الأوامر المخصصة')
            .setDescription(commandList.map(cmd => `\`${cmd}\``).join(', '))
            .setFooter({ text: `العدد الكلي: ${commandList.length} أمر` })
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};
