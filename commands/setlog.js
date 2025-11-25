const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../database');

module.exports = {
    name: 'setlog',
    description: 'تعيين قناة اللوق',
    async execute(message, args, client) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return message.reply('❌ يجب أن تكون أدمن لاستخدام هذا الأمر!');
        }

        const guildId = message.guild.id;
        const channel = message.mentions.channels.first() || message.channel;

        if (!channel) {
            return message.reply('❌ الاستخدام: `-setlog #روم`\nأو اكتب `-setlog` في الروم اللي بدك تسجل فيه');
        }

        db.set(`logChannel_${guildId}`, channel.id);

        const embed = new EmbedBuilder()
            .setColor('#00FF00')
            .setTitle('✅ تم تعيين قناة اللوق!')
            .setDescription(`**القناة:** ${channel}\n\nسيتم تسجيل جميع الأحداث (الأوامر، المنتجات، الحذف) في هذه القناة.`)
            .addFields(
                { name: '📋 سيتم تسجيل:', value: '✓ إضافة أوامر مخصصة\n✓ إضافة رولات إدارية\n✓ إضافة منتجات\n✓ حذف أوامر/رولات/منتجات\n✓ تنفيذ أوامر مخصصة\n✓ فتح تكتات جديدة', inline: false }
            )
            .setFooter({ text: 'Logging System' })
            .setTimestamp();

        return message.reply({ embeds: [embed] });
    },
};
