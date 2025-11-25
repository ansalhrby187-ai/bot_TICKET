const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

module.exports = {
    name: 'update',
    description: 'تحديث سورس البوت',
    async execute(message, args, client) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return message.reply('❌ يجب أن تكون أدمن لاستخدام هذا الأمر!');
        }

        const loadingEmbed = new EmbedBuilder()
            .setColor('#FFD700')
            .setTitle('⏳ جاري تحديث البوت...')
            .setDescription('يرجى الانتظار، هذا قد يستغرق بعض الثواني...')
            .setFooter({ text: 'Update System' })
            .setTimestamp();

        const reply = await message.reply({ embeds: [loadingEmbed] });

        try {
            // تحديث npm packages
            await execPromise('cd /home/runner/Ticket-Bot && npm install');

            // إعادة تحميل الأوامر
            const fs = require('fs');
            const commandFiles = fs.readdirSync('./commands').filter(file => file.endsWith('.js'));
            
            for (const file of commandFiles) {
                delete require.cache[require.resolve(`./commands/${file}`)];
                const command = require(`./commands/${file}`);
                client.commands.set(command.name, command);
            }

            const successEmbed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('✅ تم تحديث البوت بنجاح!')
                .setDescription('تم تحديث جميع الأوامر والمكتبات بنجاح.\n\nالبوت جاهز للعمل! 🚀')
                .addFields(
                    { name: '🔄 تم:', value: '✓ تحديث npm packages\n✓ تحميل الأوامر الجديدة\n✓ إعادة تشغيل النظام', inline: false }
                )
                .setFooter({ text: 'Update System' })
                .setTimestamp();

            await reply.edit({ embeds: [successEmbed] });
        } catch (error) {
            const errorEmbed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ حدث خطأ أثناء التحديث!')
                .setDescription(`**الخطأ:**\n\`\`\`${error.message.slice(0, 1000)}\`\`\``)
                .setFooter({ text: 'Update System' })
                .setTimestamp();

            await reply.edit({ embeds: [errorEmbed] });
        }
    },
};
