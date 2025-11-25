const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../database');

module.exports = {
    name: 'ad',
    description: 'اختصار لأمر add - إعطاء رولات الإدارة',
    async execute(message, args, client) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return message.reply('❌ يجب أن تكون أدمن لاستخدام هذا الأمر!');
        }

        const guildId = message.guild.id;
        const subCommand = args[0]?.toLowerCase();

        if (subCommand === 'cmd') {
            const role = message.mentions.roles.first();
            
            if (!role) {
                return message.reply('❌ الاستخدام: `-ad cmd @رول`\nمثال: `-ad cmd @Admin`');
            }

            const adminRoles = db.get(`adminRoles_${guildId}`) || [];
            
            if (adminRoles.includes(role.id)) {
                return message.reply('❌ هذا الرول مضاف بالفعل كرول إداري!');
            }

            adminRoles.push(role.id);
            db.set(`adminRoles_${guildId}`, adminRoles);

            const embed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('✅ تم إضافة رول الإدارة بنجاح!')
                .setDescription(`**الرول:** ${role}\n\nسيتم إشعار أصحاب هذا الرول عند فتح تكت جديد.`)
                .setFooter({ text: 'Admin Roles System' })
                .setTimestamp();

            return message.reply({ embeds: [embed] });
        } else {
            return message.reply('❌ الاستخدام: `-ad cmd @رول`\nهذا الأمر مخصص لإضافة رولات الإدارة فقط!');
        }
    },
};
