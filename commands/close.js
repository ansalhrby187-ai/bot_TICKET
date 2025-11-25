const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../database');

module.exports = {
    name: 'close',
    description: 'إغلاق التكت (للإدارة فقط)',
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
            return message.reply('❌ فقط الإدارة يمكنهم إغلاق التكت!');
        }

        // الحصول على معرف صاحب التكت
        const ticketUserId = channel.topic.split('-')[1];

        const embed = new EmbedBuilder()
            .setColor('#FF0000')
            .setTitle('🔒 جاري إغلاق التكت...')
            .setDescription('سيتم إغلاق هذا التكت خلال 3 ثوانٍ...')
            .setFooter({ text: 'Ticket System' })
            .setTimestamp();

        await message.reply({ embeds: [embed] });

        setTimeout(async () => {
            try {
                // تغيير الـ permissions - إخفاء من المستخدم
                const permissionsToSet = [
                    {
                        id: guildId,
                        deny: [PermissionFlagsBits.ViewChannel],
                    }
                ];

                // إضافة رولات الإدارة فقط
                adminRoles.forEach(roleId => {
                    permissionsToSet.push({
                        id: roleId,
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
                    });
                });

                await channel.permissionOverwrites.set(permissionsToSet);

                // إضافة علامة أن التكت مغلق
                await channel.setTopic(`ticket-${ticketUserId}-CLOSED`);

                const closedEmbed = new EmbedBuilder()
                    .setColor('#FF0000')
                    .setTitle('🔒 تم إغلاق التكت')
                    .setDescription('تم إغلاق هذا التكت بنجاح.')
                    .setFooter({ text: 'Ticket System' })
                    .setTimestamp();

                await channel.send({ embeds: [closedEmbed] });

                // إرسال لوق
                const logChannelId = db.get(`logChannel_${guildId}`);
                if (logChannelId) {
                    try {
                        const logChannel = await message.guild.channels.fetch(logChannelId);
                        if (logChannel) {
                            const logEmbed = new EmbedBuilder()
                                .setColor('#FF0000')
                                .setTitle('🔒 تم إغلاق تكت')
                                .setDescription(`**التكت:** ${channel}\n**أغلقه:** ${message.author}`)
                                .setAuthor({ name: message.author.tag, iconURL: message.author.displayAvatarURL() })
                                .setFooter({ text: 'Ticket Bot Logs' })
                                .setTimestamp();
                            await logChannel.send({ embeds: [logEmbed] });
                        }
                    } catch (error) {
                        console.error('Error sending log:', error);
                    }
                }
            } catch (error) {
                console.error('Error closing ticket:', error);
                await message.channel.send('❌ حدث خطأ أثناء إغلاق التكت!');
            }
        }, 3000);
    },
};
