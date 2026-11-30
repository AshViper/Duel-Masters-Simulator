---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/queries.ts（1377行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L32 **export** fn `sealForQueries`
- L36 fn `cached`
- L46 **export** fn `def`
- L67 fn `creatureIfMet`
- L78 fn `asTamaseed`
- L86 fn `withGodLinks`
- L107 **export** fn `godLinkKinds`
- L114 **export** fn `psychicBackDef`
- L126 fn `withSouls`
- L146 fn `withSurvivors`
- L160 **export** fn `forbiddenDef`
- L184 **export** fn `isIgnored`
- L192 **export** fn `battleCards`
- L198 **export** fn `battleAndFields`
- L203 **export** fn `canSummonFromZone`
- L212 **export** fn `zoneSummonSource`
- L230 fn `hyperDef`
- L247 **export** fn `hyperizeCandidates`
- L264 **export** fn `manaHasAllCivs`
- L269 fn `payCivs`
- L275 **export** fn `matchFilter`
- L286 fn `matchFilterImpl`
- L386 **export** fn `canTapAbility`
- L393 **export** fn `gearsOn`
- L398 **export** fn `matchFace`
- L420 **export** interface `ActiveStatic`
- L427 **export** fn `activeStatics`
- L431 fn `activeStaticsImpl`
- L452 **export** fn `abilitiesIgnored`
- L464 **export** fn `shieldTriggerLocked`
- L472 fn `ownerMatches`
- L476 fn `appliesToCreature`
- L486 fn `mergeKeywords`
- L500 **export** fn `keywords`
- L504 fn `keywordsImpl`
- L521 **export** fn `withoutAttackLocks`
- L527 **export** fn `ignoresAttackLocks`
- L531 **export** fn `power`
- L535 fn `powerImpl`
- L555 **export** fn `breakerCount`
- L573 fn `justDiving`
- L580 **export** fn `isUntargetable`
- L589 **export** fn `cannotBeAttacked`
- L595 **export** fn `oncePerTurnCostMods`
- L616 **export** fn `effectiveCost`
- L620 fn `effectiveCostImpl`
- L677 **export** fn `usesHyperEnergy`
- L685 **export** fn `sasageruCandidates`
- L697 **export** fn `minimalSacrifice`
- L712 **export** fn `playLimitReached`
- L727 **export** fn `isAura`
- L731 **export** fn `isCrossGear`
- L736 **export** fn `isGrCard`
- L741 **export** fn `canCross`
- L751 **export** fn `cannotLeaveNow`
- L761 **export** fn `cannotLose`
- L771 **export** fn `handProtected`
- L776 **export** fn `forcedAttackers`
- L781 **export** fn `entryBlocked`
- L792 **export** fn `useBlocked`
- L808 **export** fn `freeCross`
- L813 **export** fn `crossCost`
- L817 **export** fn `playRestriction`
- L847 **export** fn `isSummoningSick`
- L856 **export** fn `canAttackWith`
- L860 fn `canAttackWithImpl`
- L874 **export** fn `attackTargets`
- L878 fn `attackTargetsImpl`
- L914 **export** fn `blockersFor`
- L939 **export** fn `targetCandidates`
- L966 **export** fn `countQuantity`
- L984 **export** fn `evalCondition`
- L1123 fn `simpleSpec`
- L1128 **export** fn `multiEvolveSpec`
- L1133 **export** fn `evolveSourceCandidates`
- L1146 **export** fn `validEvolveSources`
- L1156 **export** fn `defaultEvolveSources`
- L1169 **export** fn `evolutionBases`
- L1185 fn `matchesEvolvesFrom`
- L1194 **export** fn `canBeEvolutionSource`
- L1207 **export** fn `choosePayment`
- L1214 **export** fn `untappedPaySources`
- L1222 **export** fn `payMana`
- L1247 fn `assignCivs`
- L1265 **export** fn `altCost`
- L1280 **export** fn `altPayment`
- L1285 **export** fn `altUsable`
- L1299 **export** fn `canPlayAlt`
- L1307 **export** fn `fushigiCandidates`
- L1311 **export** fn `canPlay`
- L1315 fn `canPlayImpl`
- L1335 **export** fn `untappedManaCount`
- L1339 **export** fn `isIdle`
- L1343 **export** fn `instancesIn`
- L1348 **export** fn `attackSwapCandidates`
- L1373 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:986 · and:988 · or:990 · compare:992 · attackedThisTurn:997 · selfIsEvolution:999 · summonedThisTurn:1005 · castThisTurn:1007 · turnTally:1009 · chosenDistinctNames:1019 · didNot:1023 · enteredFreeThisTurn:1025 · nthAttackThisTurn:1027 · enteredNamedThisTurn:1029 · firstAttackThisTurn:1031 · crossed:1033 · entry:1037 · godLinked:1046 · shieldForce:1048 · selfPower:1052 · selfAttacking:1057 · civsInBattle:1059 · gearAttached:1071 · selfTapped:1075 · wonBattleThisTurn:1077 · selfEnteredThisTurn:1079 · attackedWithPower:1081 · subjectEnteredFree:1085 · enteredThisTurn:1087 · underCount:1091 · opponentTurn:1093 · inExtraTurn:1095 · shieldsBrokenThisTurn:1097 · playedFreeThisTurn:1099 · enteredByRevolution:1103 · usedThisTurn:1105 · chosenMatches:1107 · firstTapThisTurn:1111

