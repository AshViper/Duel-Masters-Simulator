---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/queries.ts（1439行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L33 **export** fn `sealForQueries`
- L37 fn `cached`
- L47 **export** fn `def`
- L68 fn `creatureIfMet`
- L79 fn `asTamaseed`
- L87 fn `withGodLinks`
- L108 **export** fn `godLinkKinds`
- L115 **export** fn `psychicBackDef`
- L127 fn `withSouls`
- L147 fn `withSurvivors`
- L161 **export** fn `forbiddenDef`
- L185 **export** fn `isIgnored`
- L193 **export** fn `battleCards`
- L199 **export** fn `battleAndFields`
- L204 **export** fn `castleShields`
- L208 **export** fn `isCastleDef`
- L213 **export** fn `canSummonFromZone`
- L222 **export** fn `zoneSummonSource`
- L240 fn `hyperDef`
- L257 **export** fn `hyperizeCandidates`
- L274 **export** fn `manaHasAllCivs`
- L282 fn `payCivs`
- L288 **export** fn `matchFilter`
- L299 fn `matchFilterImpl`
- L400 **export** fn `canTapAbility`
- L407 **export** fn `gearsOn`
- L412 **export** fn `matchFace`
- L434 **export** interface `ActiveStatic`
- L441 **export** fn `activeStatics`
- L445 fn `activeStaticsImpl`
- L466 **export** fn `abilitiesIgnored`
- L480 fn `namedIgnored`
- L489 **export** fn `cardLabel`
- L506 **export** fn `shieldTriggerIgnored`
- L523 **export** fn `shieldTriggerLocked`
- L531 fn `ownerMatches`
- L535 fn `appliesToCreature`
- L545 fn `mergeKeywords`
- L559 **export** fn `keywords`
- L563 fn `keywordsImpl`
- L580 **export** fn `withoutAttackLocks`
- L586 **export** fn `ignoresAttackLocks`
- L590 **export** fn `power`
- L594 fn `powerImpl`
- L614 **export** fn `breakerCount`
- L632 fn `justDiving`
- L639 **export** fn `isUntargetable`
- L648 **export** fn `cannotBeAttacked`
- L654 **export** fn `oncePerTurnCostMods`
- L675 **export** fn `effectiveCost`
- L679 fn `effectiveCostImpl`
- L736 **export** fn `usesHyperEnergy`
- L744 **export** fn `sasageruCandidates`
- L756 **export** fn `minimalSacrifice`
- L771 **export** fn `playLimitReached`
- L786 **export** fn `isAura`
- L790 **export** fn `isCrossGear`
- L795 **export** fn `isGrCard`
- L800 **export** fn `canCross`
- L810 **export** fn `cannotLeaveNow`
- L820 **export** fn `cannotLose`
- L830 **export** fn `handProtected`
- L835 **export** fn `forcedAttackers`
- L840 **export** fn `entryBlocked`
- L851 **export** fn `useBlocked`
- L867 **export** fn `freeCross`
- L872 **export** fn `crossCost`
- L876 **export** fn `playRestriction`
- L908 **export** fn `isSummoningSick`
- L917 **export** fn `canAttackWith`
- L921 fn `canAttackWithImpl`
- L935 **export** fn `attackTargets`
- L939 fn `attackTargetsImpl`
- L976 **export** fn `blockersFor`
- L1001 **export** fn `targetCandidates`
- L1028 **export** fn `countQuantity`
- L1046 **export** fn `evalCondition`
- L1185 fn `simpleSpec`
- L1190 **export** fn `multiEvolveSpec`
- L1195 **export** fn `evolveSourceCandidates`
- L1208 **export** fn `validEvolveSources`
- L1218 **export** fn `defaultEvolveSources`
- L1231 **export** fn `evolutionBases`
- L1247 fn `matchesEvolvesFrom`
- L1256 **export** fn `canBeEvolutionSource`
- L1269 **export** fn `choosePayment`
- L1276 **export** fn `untappedPaySources`
- L1284 **export** fn `payMana`
- L1309 fn `assignCivs`
- L1327 **export** fn `altCost`
- L1342 **export** fn `altPayment`
- L1347 **export** fn `altUsable`
- L1361 **export** fn `canPlayAlt`
- L1369 **export** fn `fushigiCandidates`
- L1373 **export** fn `canPlay`
- L1377 fn `canPlayImpl`
- L1397 **export** fn `untappedManaCount`
- L1401 **export** fn `isIdle`
- L1405 **export** fn `instancesIn`
- L1410 **export** fn `attackSwapCandidates`
- L1435 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1048 · and:1050 · or:1052 · compare:1054 · attackedThisTurn:1059 · selfIsEvolution:1061 · summonedThisTurn:1067 · castThisTurn:1069 · turnTally:1071 · chosenDistinctNames:1081 · didNot:1085 · enteredFreeThisTurn:1087 · nthAttackThisTurn:1089 · enteredNamedThisTurn:1091 · firstAttackThisTurn:1093 · crossed:1095 · entry:1099 · godLinked:1108 · shieldForce:1110 · selfPower:1114 · selfAttacking:1119 · civsInBattle:1121 · gearAttached:1133 · selfTapped:1137 · wonBattleThisTurn:1139 · selfEnteredThisTurn:1141 · attackedWithPower:1143 · subjectEnteredFree:1147 · enteredThisTurn:1149 · underCount:1153 · opponentTurn:1155 · inExtraTurn:1157 · shieldsBrokenThisTurn:1159 · playedFreeThisTurn:1161 · enteredByRevolution:1165 · usedThisTurn:1167 · chosenMatches:1169 · firstTapThisTurn:1173

