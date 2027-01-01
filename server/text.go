package main

// Everything the bot says, in Amharic and English.
var texts = map[string][2]string{
	"help": {"ሰላም! ድምፅ ይላኩልኝ፣ ጽሑፍ አድርጌ ወደ ሰነድዎ እጨምረዋለሁ።\n\n🎙 ድምፅ ይላኩ → ጽሑፍ ይሆናል\n⌨️ ጽሑፍ ይላኩ → እንዳለ ይጨመራል\n✏️ ለማረም፦ ለጽሑፉ መልስ (reply) ትክክለኛውን ይላኩ\n\n/new አዲስ ሰነድ\n/chapter አዲስ ምዕራፍ\n/export ፋይል ማውጣት\n/docs ሰነዶቼ\n/view ሰነዱን ማየት\n/rename ርዕስ መቀየር\n/undo የመጨረሻውን ማጥፋት\n/settings ምርጫዎች\n/privacy የእርስዎ መረጃ",
		"Hello! Send me a voice message and I'll add it to your document as text.\n\n🎙 Send voice → it becomes text\n⌨️ Send text → added as it is\n✏️ To correct: reply to a passage with the right text\n\n/new New document\n/chapter New chapter\n/export Get the file\n/docs My documents\n/view Read the document\n/rename Change the title\n/undo Remove the last passage\n/settings Options\n/privacy Your data"},
	"untitled":  {"ርዕስ አልባ", "Untitled"},
	"askNew":    {"የአዲሱ ሰነድ ርዕስ ምን ይሁን?", "What is the new document's title?"},
	"askChap":   {"የምዕራፉ ርዕስ ምን ይሁን?", "What is the chapter's title?"},
	"askName":   {"አዲሱ ርዕስ ምን ይሁን?", "What is the new title?"},
	"made":      {"📄 «%s» ተከፍቷል። ድምፅ ይላኩ።", "📄 “%s” is open. Send a voice message."},
	"chapter":   {"📑 ምዕራፍ፦ %s", "📑 Chapter: %s"},
	"renamed":   {"ርዕሱ «%s» ሆኗል።", "The title is now “%s”."},
	"working":   {"⏳ እየሰማሁ ነው…", "⏳ Listening…"},
	"none":      {"ምንም ንግግር አልሰማሁም። ቀረብ ብለው ይሞክሩ።", "I didn't hear any speech. Try closer to the microphone."},
	"failed":    {"ይቅርታ፣ አልተሳካም። እንደገና ይላኩት።", "Sorry, that didn't work. Please send it again."},
	"long":      {"ይህ በጣም ረጅም ነው። እስከ %d ደቂቃ ድረስ ከፋፍለው ይላኩ።", "That is too long. Please send parts of up to %d minutes."},
	"big":       {"ፋይሉ ከ20 MB ይበልጣል። አሳንሰው ይላኩ።", "The file is over 20 MB. Please send a smaller one."},
	"kind":      {"ድምፅ ወይም ጽሑፍ ይላኩልኝ።", "Please send voice or text."},
	"added":     {"✅ ተጨምሯል።", "✅ Added."},
	"fixed":     {"✏️ ታርሟል", "✏️ Corrected"},
	"undone":    {"↩️ ጠፍቷል፦ %s", "↩️ Removed: %s"},
	"empty":     {"ሰነዱ ባዶ ነው። መጀመሪያ ድምፅ ይላኩ።", "The document is empty. Send a voice message first."},
	"docs":      {"ሰነዶችዎ፦ ለመክፈት ይንኩ", "Your documents: tap one to open it"},
	"nodocs":    {"እስካሁን ሰነድ የለም። ድምፅ ይላኩ ወይም /new", "No documents yet. Send a voice message or /new"},
	"full":      {"ገደቡ ላይ ደርሰዋል። አንድ ሰነድ አውጥተው ያጥፉ።", "You've reached the limit. Export a document, then delete it."},
	"delask":    {"«%s» ይጥፋ? መመለስ አይቻልም።", "Delete “%s”? This can't be undone."},
	"yes":       {"🗑 አዎ፣ ይጥፋ", "🗑 Yes, delete"},
	"no":        {"ተወው", "Keep it"},
	"deleted":   {"ጠፍቷል።", "Deleted."},
	"kept":      {"እሺ፣ አልተነካም።", "OK, nothing was deleted."},
	"settings":  {"ምርጫዎች፦ ለመቀየር ይንኩ", "Options: tap to change"},
	"caption":   {"%s · %d ቃላት", "%s · %d words"},
	"bExport":   {"📄 ፋይል አውጣ", "📄 Get file"},
	"bAgainEn":  {"🔁 በእንግሊዝኛ ስማው", "🔁 Hear it as English"},
	"bAgainAm":  {"🔁 በአማርኛ ስማው", "🔁 Hear it as Amharic"},
	"bDel":      {"🗑 አጥፋ", "🗑 Remove"},
	"sUI":       {"የቦቱ ቋንቋ፦ አማርኛ", "Bot language: English"},
	"sSpeech":   {"የምናገረው፦ %s", "I speak: %s"},
	"sFormat":   {"ፋይል፦ %s", "File: %s"},
	"sFont":     {"ፊደል፦ %s", "Font: %s"},
	"sSize":     {"መጠን፦ %d", "Size: %d"},
	"sSpace":    {"የመስመር ክፍተት፦ %.3g", "Line spacing: %.3g"},
	"sSplitOn":  {"ረጅም ዝምታ → አዲስ አንቀጽ፦ አዎ", "Long pause → new paragraph: on"},
	"sSplitOff": {"ረጅም ዝምታ → አዲስ አንቀጽ፦ አይ", "Long pause → new paragraph: off"},
	"am":        {"አማርኛ", "Amharic"},
	"en":        {"እንግሊዝኛ", "English"},
	"gone":      {"ይህ ጽሑፍ ሰነዱ ውስጥ የለም።", "That passage is no longer in the document."},
	"busy":      {"ብዙ መልእክት ወረፋ ላይ አለ። ትንሽ ቆይተው ይላኩ።", "Many messages are waiting. Please send it again in a moment."},
	"private":   {"ይህ ቦት ለተፈቀደላቸው ብቻ ነው።", "This bot is for invited people only."},
	"privacy": {"🔒 የእርስዎ መረጃ\n\n• ድምፅዎ በTelegram በኩል ወደዚህ ቦት ሰርቨር ይመጣል። ጽሑፍ ከሆነ በኋላ ድምፁ ከሰርቨሩ ይጠፋል፤ በTelegram ውይይታችን ውስጥ ግን ይቆያል።\n• ጽሑፍዎ እስኪያጠፉት ድረስ ሰርቨሩ ላይ ይቀመጣል፤ የቦቱ ባለቤት ሊያየው ይችላል።\n• ድምፅዎ ወደ ሌላ የAI ድርጅት አይላክም።\n\nሁሉንም ለማጥፋት፦ /forget",
		"🔒 Your data\n\n• Your voice reaches this bot's server through Telegram. It is deleted from the server once it is text, but stays in our Telegram chat.\n• Your text stays on the server until you delete it, and the bot's owner could read it.\n• Your voice is not sent to any other AI company.\n\nTo delete everything: /forget"},
	"forgetask": {"ሁሉም ሰነዶችዎ እና ምርጫዎችዎ ይጥፉ? መመለስ አይቻልም።", "Delete all your documents and options? This can't be undone."},
}

func tr(ui, key string) string {
	if ui == "en" {
		return texts[key][1]
	}
	return texts[key][0]
}
