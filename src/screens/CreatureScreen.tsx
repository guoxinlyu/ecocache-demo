import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { answerFromSite } from '../companion';
import { getSite } from '../data/sites';
import { RootStackParamList } from '../navigation';
import { useDiscovery } from '../state';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Creature'>;

type ChatLine = {
  id: string;
  role: 'user' | 'companion';
  text: string;
  citation?: string;
};

export function CreatureScreen({ route }: Props) {
  const site = getSite(route.params.siteId);
  const { progress, markQuizCorrect } = useDiscovery();
  const discovery = site ? progress.discoveries[site.id] : undefined;
  const quizCorrect = discovery?.quizCorrect ?? false;
  const capturedVia = discovery?.via ?? 'qr';
  const [draft, setDraft] = useState('');
  const [quizNote, setQuizNote] = useState('');
  const [lines, setLines] = useState<ChatLine[]>(() =>
    site
      ? [
          {
            id: 'hello',
            role: 'companion',
            text: `我是${site.creature.name}。我只根据「${site.name}」的资料回答，资料里没有的内容我会直接说不知道。`,
          },
        ]
      : [],
  );

  if (!site || (!discovery && !route.params.justCaptured)) {
    return (
      <View style={styles.missing}>
        <Text style={styles.title}>这只生物还没收集到</Text>
        <Text style={styles.body}>先在地图进入签到范围，或扫描对应二维码。</Text>
      </View>
    );
  }

  const ask = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) {
      return;
    }
    const reply = answerFromSite(site, trimmed);
    setLines((current) => [
      ...current,
      { id: `${Date.now()}-q`, role: 'user', text: trimmed },
      { id: `${Date.now()}-a`, role: 'companion', text: reply.text, citation: reply.citation },
    ]);
    setDraft('');
  };

  const choose = (index: number) => {
    if (!discovery || quizCorrect) {
      return;
    }
    if (index === site.quiz.answerIndex) {
      markQuizCorrect(site.id);
      setQuizNote('答对了，+10 分。');
      return;
    }
    setQuizNote('还不对。可以看看上面的地点资料再选一次。');
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={88}
    >
      <ScrollView contentContainerStyle={styles.content}>
        {route.params.justCaptured ? <Text style={styles.banner}>已记录这次发现</Text> : null}
        <Text style={styles.emoji}>{site.creature.emoji}</Text>
        <Text style={styles.kicker}>{site.creature.status}</Text>
        <Text style={styles.title}>{site.creature.name}</Text>
        <Text style={styles.latin}>{site.creature.latin}</Text>
        <Text style={styles.body}>{site.summary}</Text>
        <Text style={styles.meta}>
          {site.name} · {capturedVia === 'qr' ? '二维码捕获' : '范围内签到'} · {site.points} 分
          {quizCorrect ? ' · 小测 +10' : ''}
        </Text>

        <Text style={styles.section}>地点资料</Text>
        {site.facts.map((fact) => (
          <View key={fact.title} style={styles.fact}>
            <Text style={styles.factTitle}>{fact.title}</Text>
            <Text style={styles.body}>{fact.text}</Text>
          </View>
        ))}

        <Text style={styles.section}>小测</Text>
        <View style={styles.fact}>
          <Text style={styles.factTitle}>{site.quiz.question}</Text>
          {site.quiz.options.map((option, index) => {
            const chosen = quizCorrect && index === site.quiz.answerIndex;
            return (
              <Pressable
                key={option}
                style={[styles.option, chosen && styles.optionCorrect]}
                onPress={() => choose(index)}
              >
                <Text style={styles.optionText}>{option}</Text>
              </Pressable>
            );
          })}
          {quizNote ? <Text style={styles.note}>{quizNote}</Text> : null}
        </View>

        <Text style={styles.section}>伙伴对话</Text>
        {lines.map((line) => (
          <View key={line.id} style={[styles.bubble, line.role === 'user' ? styles.user : styles.companion]}>
            <Text style={line.role === 'user' ? styles.userText : styles.body}>{line.text}</Text>
            {line.citation ? <Text style={styles.citation}>{line.citation}</Text> : null}
          </View>
        ))}
        <View style={styles.prompts}>
          {site.prompts.map((prompt) => (
            <Pressable key={prompt} style={styles.prompt} onPress={() => ask(prompt)}>
              <Text style={styles.promptText}>{prompt}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <View style={styles.composer}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="问一个和这个地点有关的问题"
          placeholderTextColor="#8A8175"
          style={styles.input}
          returnKeyType="send"
          onSubmitEditing={() => ask(draft)}
        />
        <Pressable style={styles.send} onPress={() => ask(draft)}>
          <Text style={styles.sendText}>发送</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.bg },
  content: { padding: 20, paddingBottom: 28 },
  missing: { flex: 1, backgroundColor: theme.bg, padding: 24, justifyContent: 'center' },
  banner: {
    alignSelf: 'flex-start',
    backgroundColor: theme.inRange,
    color: theme.mossDark,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 10,
  },
  emoji: { fontSize: 48 },
  kicker: { color: theme.clay, fontWeight: '700', marginTop: 8 },
  title: { fontSize: 32, fontWeight: '700', color: theme.ink },
  latin: { color: theme.muted, fontStyle: 'italic', marginBottom: 8 },
  body: { color: theme.ink, lineHeight: 22 },
  meta: { color: theme.muted, marginTop: 8 },
  section: { marginTop: 22, marginBottom: 8, fontSize: 18, fontWeight: '700', color: theme.ink },
  fact: {
    backgroundColor: theme.cream,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 14,
    marginBottom: 8,
    gap: 6,
  },
  factTitle: { fontWeight: '700', color: theme.mossDark },
  option: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 12,
    backgroundColor: '#fff',
  },
  optionCorrect: { borderColor: theme.moss, backgroundColor: theme.inRange },
  optionText: { color: theme.ink, fontWeight: '600' },
  note: { color: theme.moss, fontWeight: '700' },
  bubble: { borderRadius: 16, padding: 12, marginBottom: 8 },
  companion: { backgroundColor: theme.cream, borderWidth: 1, borderColor: theme.line },
  user: { backgroundColor: theme.mossDark, alignSelf: 'flex-end', maxWidth: '90%' },
  userText: { color: '#fff', lineHeight: 22 },
  citation: { marginTop: 6, color: theme.moss, fontSize: 12, fontWeight: '700' },
  prompts: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  prompt: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  promptText: { color: theme.ink },
  composer: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: theme.line,
    backgroundColor: theme.cream,
  },
  input: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.line,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    color: theme.ink,
  },
  send: {
    backgroundColor: theme.moss,
    borderRadius: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendText: { color: '#fff', fontWeight: '700' },
});
