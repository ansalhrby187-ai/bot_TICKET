const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'help',
    description: 'عرض قائمة الأوامر',
    async execute(message, args, client) {
        const embed = new EmbedBuilder()
            .setColor('#00FFEB')
            .setTitle('📋 قائمة الأوامر - Ticket Bot')
            .setDescription('جميع أوامر البوت المتاحة:')
            .addFields(
                { 
                    name: '🎫 أوامر التكت', 
                    value: '`-setup` - إعداد نظام التكت\n`-close` - إغلاق التكت الحالي\n`-delete` - حذف تكت معين\n`-claim` - أخذ التكت',
                    inline: false 
                },
                { 
                    name: '⚙️ أوامر الإدارة', 
                    value: '`-add cmd <اسم> <رد>` - إضافة أمر مخصص\n`-add role @رول` - إضافة رول إداري\n`-add product <اسم> <وصف>` - إضافة منتج\n`-ad role @رول` - اختصار لإضافة رول\n`-remove` - منيو حذف (أوامر/رولات/منتجات)\n`-setlog #روم` - تعيين قناة لوق الأحداث',
                    inline: false 
                },
                { 
                    name: '📦 أوامر السورس', 
                    value: '`-give source @شخص` - إرسال سورس البوت كاملاً',
                    inline: false 
                },
                { 
                    name: '🔄 أوامر النظام', 
                    value: '`-update` - تحديث البوت الكامل والأوامر',
                    inline: false 
                },
                { 
                    name: 'ℹ️ أوامر عامة', 
                    value: '`-help` - عرض هذه القائمة\n`-ping` - فحص سرعة البوت\n`-commands` - عرض الأوامر المخصصة',
                    inline: false 
                }
            )
            .setFooter({ text: 'Ticket System Bot' })
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};
