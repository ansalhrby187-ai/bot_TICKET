const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../database');

module.exports = {
    name: 'claim',
    description: 'استلام التذكرة',
    async execute(message, args, client) {
        const channel = message.channel;

        if (!channel.topic || !channel.topic.startsWith('ticket-')) {
            return message.reply('❌ هذه القناة ليست تكت!');
        }

        const guildId = message.guild.id;
        const adminRoles = db.get(`adminRoles_${guildId}`) || [];
        const isAdmin = message.member.permissions.has(PermissionFlagsBits.Administrator) || 
                       message.member.roles.cache.some(role => adminRoles.includes(role.id));

        if (!isAdmin) {
            return message.reply('❌ فقط الإدارة يمكنهم استلام التذكرة!');
        }

        const ticketData = db.get(`ticket_${channel.id}`) || {};
        
        if (ticketData.claimed) {
            return message.reply(`❌ هذه التذكرة مستلمة بالفعل من قبل <@${ticketData.claimed}>`);
        }

        ticketData.claimed = message.author.id;
        db.set(`ticket_${channel.id}`, ticketData);

        const claimEmbed = new EmbedBuilder()
            .setColor('#00FF00')
            .setTitle('✅ تم استلام التذكرة')
            .setDescription(`✅ تم استلام التذكرة من ${message.author}\n\nشكراً لانتظارك، سيتم معالجة طلبك الآن! 💙`)
            .setFooter({ text: 'Ticket System' })
            .setTimestamp();

        await message.reply({ embeds: [claimEmbed] });
    },
};
