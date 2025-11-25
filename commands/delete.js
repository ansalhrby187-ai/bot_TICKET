const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: 'delete',
    description: 'حذف تكت معين',
    async execute(message, args, client) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return message.reply('❌ يجب أن تكون أدمن لاستخدام هذا الأمر!');
        }

        const channel = message.mentions.channels.first() || message.channel;

        if (!channel.topic || !channel.topic.startsWith('ticket-')) {
            return message.reply('❌ هذه القناة ليست تكت!');
        }

        const embed = new EmbedBuilder()
            .setColor('#FF0000')
            .setTitle('🗑️ جاري حذف التكت...')
            .setDescription('سيتم حذف هذا التكت خلال 3 ثوانٍ...')
            .setFooter({ text: 'Ticket System' })
            .setTimestamp();

        await channel.send({ embeds: [embed] });

        setTimeout(async () => {
            await channel.delete();
        }, 3000);
    },
};
