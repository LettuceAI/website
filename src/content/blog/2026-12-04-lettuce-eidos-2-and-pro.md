---
title: Introducing Eidos 2 and Eidos 2 Pro
date: 2026-12-04
excerpt: The next generation of local memory for LettuceAI. Eidos 2 cuts v5's size in half to 125.6 MB for mobile, and Eidos 2 Pro brings 8,192-token recall and dedicated deduplication to desktop.
author: MegalithOfficial
avatarUrl: https://avatars.githubusercontent.com/u/74655120?v=4
categories: Announcements, Notes
cover: https://lhdgeo5fms.ufs.sh/f/m0TBUtMLsaiESkFFyjfjxYOkrVMn2NmPXpy46uELTt0boAJw
featured: true
titleFont: grotesk
heroStyle: full
---

Today we are releasing **Eidos 2** and **Eidos 2 Pro**, our new local memory models for LettuceAI. Both run entirely on your device, keep your conversations private, and are open source under Apache 2.0.

In LettuceAI, an embedding model works quietly in the background on every message. It reads what you just said, searches your past conversations, and pulls up the memories that matter for the next reply. Until now, one model had to serve both phones and desktop computers. That meant compromises on both ends.

With this release, we are splitting Eidos into two tiers so each device gets a model built for it:

- **Eidos 2** ([`Zeolit/lettuce-eidos-768d-v6`](https://huggingface.co/Zeolit/lettuce-eidos-768d-v6)) is the new default for phones and everyday laptops. At 125.6 MB, it is less than half the download size of Eidos v5 while being more accurate at finding memories, ignoring irrelevant ones, and spotting duplicates.
- **Eidos 2 Pro** ([`Zeolit/lettuce-eidos-1024d-v6-pro`](https://huggingface.co/Zeolit/lettuce-eidos-1024d-v6-pro)) is an optional tier for desktop and GPU users. At 726.5 MB, it reads twice as much text at once (8,192 tokens), makes a major jump in multilingual recall, and includes a dedicated deduplication branch that runs in the same pass.

## At a glance

| Metric | Eidos v5 (262 MB) | Eidos 2 (125.6 MB) | Eidos 2 Pro (726.5 MB) |
| --- | ---: | ---: | ---: |
| Multilingual RP memory, R@1 (768d) | 21.8% | **23.7%** | **31.6%** |
| Multilingual RP memory, R@5 (768d) | 41.4% | **44.5%** | **53.4%** |
| Cross-lingual RP memory, R@1 (768d) | 21.6% | 19.9% | **24.5%** |
| Persona-prefix, R@1 (768d) | 95.8% | 97.6% | **98.5%** |
| Summary chunks, Top-1 recall | 87.3% | **91.8%** | **94.0%** |
| Summary chunks, neutral FPR ↓ | 93.3% | **11.1%** | **8.9%** |
| Semantic dedup, ROC-AUC | 0.626 | **0.704** | **0.778** |
| Semantic dedup, recall @ 17.3% FPR | 67.0%\* | **46.9%** | **66.0%** |
| MTEB(Multilingual, v2) Mean (Task) | - | **52.58** | **69.01** |
| Context length | 4,096 | **4,096** | **8,192** |

*\*v5's 67.0% recall was measured at 38.5% FPR. Eidos 2 Pro's dedup numbers were measured directly on the shipped INT8 ONNX file.*

**What these metrics mean:** **R@1 and R@5** measure how often the right memory shows up first (or in the top five). **FPR** (False Positive Rate) is how often an unrelated memory slips past the filter, so lower is better. **ROC-AUC** measures how cleanly a model tells true duplicates apart from similar-looking events (1.0 is perfect, 0.5 is a coin flip). **MTEB** is a public 131-task benchmark for general multilingual text understanding.

![Eidos 2, Eidos 2 Pro, and Eidos v5 compared on multilingual RP memory, persona-prefix retrieval, and disk footprint](https://lhdgeo5fms.ufs.sh/f/m0TBUtMLsaiE0zk08vyk6DfZnzYUrwN8u5WjlCsBoTG7H4ei)

## Remembering the right scene

Searching a long roleplay or chat history is very different from searching the web. Over time, a story builds up thousands of memories about the exact same characters, locations, and objects. Knowing that a memory mentions "Elara" and "a sword" is not enough. The model has to tell the difference between *"Elara hid the sword in the well"* and *"Elara took the sword to the blacksmith."*

We test this on a 15-language benchmark of 25,364 queries and 12,682 memories, where every scenario includes a deliberate look-alike memory about the same characters. Eidos 2 lifts first-result accuracy from 21.8% to 23.7% while cutting the download size in half. Eidos 2 Pro climbs to 31.6% first-result accuracy and 53.4% top-five accuracy, and also delivers our strongest cross-lingual recall (24.5%) for chats that mix languages.

For perspective, a strong general-purpose compact model like `bekko-embedding-v1-a25m` scores 9.5% on the same test. Training directly for conversational memory makes a noticeable difference in how often characters remember what actually happened.

## Knowing when to stay quiet

Good memory is not only about pulling things up. It is just as much about staying out of the way when a message does not refer to anything in the past, and avoiding messy duplicate entries as a conversation grows.

In v5, similarity scores were packed too tightly together. When LettuceAI checked a neutral message that referred to nothing in a summary archive, 93.3% of those checks still crossed the threshold and pulled in unrelated context. Eidos 2 drops those false triggers by more than 8x, down to 11.1%, while raising summary recall to 91.8%. Eidos 2 Pro brings false triggers down further to 8.9% with 94.0% recall.

![Summary grounding recall vs false trigger rate, and semantic deduplication AUC vs false merge rate](https://lhdgeo5fms.ufs.sh/f/m0TBUtMLsaiEAlGuATq6HVGa4JAWoXSTlxK7bywCNnupM92j)

Deduplication is the other half of keeping memory clean. When a chat saves a slightly reworded version of a fact it already knows, the model has to decide whether to merge them or keep both. Eidos 2 improves separation quality from 0.626 to 0.704 ROC-AUC and cuts accidental merges in half.

With Eidos 2 Pro, we ran into an interesting problem during training. Retrieval and deduplication pull a model in opposite directions: retrieval wants broad questions to match related memories, while deduplication needs to spot tiny factual differences between almost identical sentences. Whenever we pushed a single vector hard enough to beat Eidos 2 on deduplication, retrieval accuracy fell.

Instead of compromising either task, Eidos 2 Pro uses a dual-branch design inside a single model file. The first 20 layers are shared, and the final 8 layers split into two specialized heads: one for memory search (`embedding`) and a compact 256-dimensional head built specifically for deduplication (`dedup_embedding`). Both are computed in one pass, keeping retrieval untouched at 31.6% while lifting dedup recall to 66.0% at the same false-positive rate (0.778 ROC-AUC).

## Half the size on mobile, with more room to think

A common bottleneck in multilingual models is the vocabulary table, the giant dictionary that turns words into numbers. In Eidos v5, 201M of the model's 262M parameters were spent on that dictionary alone, leaving 60M parameters for the layers that actually reason about meaning.

For Eidos 2, we compressed the vocabulary table 4x and put that budget back into the core network. The result is a 125.6 MB model that actually has 26% more transformer capacity than v5 (75.7M parameters vs 60M) in less than half the file size.

![Parameter breakdown showing how rank-192 SVD shrinks the vocabulary 4x while leaving a larger transformer than v5](https://lhdgeo5fms.ufs.sh/f/m0TBUtMLsaiEIQVvWuH5ZchmM4LX9xYKk8DP0ard7TuUASve)

We also changed how Eidos 2 summarizes a passage into a single vector. Standard models often average every word equally, which gives filler words like *"the"*, *"in"*, and *"a"* the same weight as character names and locations. Eidos 2 adds a lightweight attention pooling layer that learns which words matter most in a memory and lets filler fade into the background.

![Comparison of uniform mean pooling versus Eidos 2 learned attention pooling weights across a roleplay memory](https://lhdgeo5fms.ufs.sh/f/m0TBUtMLsaiExmw8hOaUkw2MN5G1QtVTFbq6Audpci7RZUDX)

## Smaller memory databases and lossless compression

Both models are trained with Matryoshka embeddings, which pack the most important information into the front of each vector. That means LettuceAI can store shorter vectors to save space on disk without re-embedding your chats. On persona-prefix retrieval, Eidos 2 at just 64 dimensions (95.6%) matches v5 at its full 768 dimensions (95.8%) using 12x less storage. On multilingual RP, Eidos 2 Pro at 256 dimensions (25.7%) outperforms Eidos 2 at its full 768 dimensions (23.7%).

![Matryoshka retention across vector sizes on persona-prefix retrieval](https://lhdgeo5fms.ufs.sh/f/m0TBUtMLsaiEBl3QOcXeaxpi2W1v7t9cGgFBwm4kZdrEyDTJ)

To keep downloads small without losing accuracy, both models ship with W8A32 weight-only quantization: weights are stored as compact 8-bit integers on disk, while live calculations stay in full 32-bit floating point. Standard 8-bit activation quantization noticeably hurt recall in our tests, whereas W8A32 preserves over 0.998 cosine similarity to full precision on retrieval embeddings.

## General multilingual performance

Beyond our own chat-memory suite, we tested on all 131 tasks of `MTEB(Multilingual, v2)`, the standard public benchmark covering search, similarity, reranking, classification, and cross-lingual matching across more than 100 languages.

![MTEB(Multilingual, v2) overall Mean (Task) comparison and 7-category capability profile](https://lhdgeo5fms.ufs.sh/f/m0TBUtMLsaiEdqFPw1pPCcV0eNMqHE2pOGjTY185FLrRZvst)

Eidos 2 scores 52.58 Mean (Task) zero-shot at 125M parameters, ahead of much larger general-purpose models like `LaBSE` (471M, 52.07) and `paraphrase-multilingual-mpnet-base-v2` (278M, 51.93). Eidos 2 Pro reaches 69.01 Mean (Task) across the 131 tasks, with 82.85 on Bitext Mining, 82.07 on Pair Classification, 77.09 on STS, and 70.75 on Retrieval.

## Availability and specifications

Both models are available today on HuggingFace under Apache 2.0. Eidos 2 is the default in LettuceAI for mobile and desktop; Eidos 2 Pro is available as an optional upgrade for desktop and GPU setups.

| | Eidos 2 | Eidos 2 Pro |
| --- | --- | --- |
| Architecture | ModernBERT, 16 layers, compressed vocab, attention pool | Dual-branch Qwen3 (20 shared + 8 retrieval + 8 dedup layers), last-token pool |
| Output | 768d (Matryoshka 512 / 384 / 256 / 128 / 64) | `embedding`: 1024d (Matryoshka 768..128) · `dedup_embedding`: 256d |
| Context length | 4,096 tokens | 8,192 tokens |
| Target devices | Mobile and desktop | Desktop / GPU |
| ONNX INT8 (W8A32) | 125.6 MB | 726.5 MB (single-pass dual-branch) |
| License | Apache 2.0 | Apache 2.0 |
| Model card | [`Zeolit/lettuce-eidos-768d-v6`](https://huggingface.co/Zeolit/lettuce-eidos-768d-v6) | [`Zeolit/lettuce-eidos-1024d-v6-pro`](https://huggingface.co/Zeolit/lettuce-eidos-1024d-v6-pro) |
