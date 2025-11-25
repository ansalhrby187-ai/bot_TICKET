const { EmbedBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const db = require('../database');

module.exports = {
    name: 'archive',
    description: 'حذف تكت مغلق (للإدارة فقط)',
    async execute(message, args, client) {
        const channel = message.channel;

        if (!channel.topic || !channel.topic.includes('CLOSED')) {
            return message.reply('❌ هذا التكت ليس مغلق بعد! استخدم زر الإغلاق أولاً.');
        }

        const guildId = message.guild.id;
        const adminRoles = db.get(`adminRoles_${guildId}`) || [];
        const isAdmin = message.member.permissions.has(PermissionFlagsBits.Administrator) || 
                       message.member.roles.cache.some(role => adminRoles.includes(role.id));

        if (!isAdmin) {
            return message.reply('❌ فقط الإدارة يمكنهم حذف التكتات!');
        }

        const deleteButton = new ButtonBuilder()
            .setCustomId('confirm_archive')
            .setLabel('تأكيد الحذف')
            .setStyle(ButtonStyle.Danger);

        const cancelButton = new ButtonBuilder()
            .setCustomId('cancel_archive')
            .setLabel('إلغاء')
            .setStyle(ButtonStyle.Secondary);

        const row = new ActionRowBuilder()
            .addComponents(deleteButton, cancelButton);

        const embed = new EmbedBuilder()
            .setColor('#FFD700')
            .setTitle('⚠️ تأكيد حذف التكت')
            .setDescription('هل أنت متأكد من حذف هذا التكت؟ لا يمكن استرجاعه!')
            .setFooter({ text: 'Archive System' })
            .setTimestamp();

        await message.reply({ embeds: [embed], components: [row] });
    },
};
