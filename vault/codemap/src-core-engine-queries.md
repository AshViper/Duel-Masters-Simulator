---
tags: [codemap, generated]
generated: 2026-12-01
---
# src/core/engine/queries.ts（1456行）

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
- L275 **export** fn `manaHasAllCivs`
- L286 fn `payCivs`
- L292 **export** fn `matchFilter`
- L303 fn `matchFilterImpl`
- L405 **export** fn `canTapAbility`
- L412 **export** fn `gearsOn`
- L417 **export** fn `matchFace`
- L439 **export** interface `ActiveStatic`
- L446 **export** fn `activeStatics`
- L450 fn `activeStaticsImpl`
- L471 **export** fn `abilitiesIgnored`
- L487 fn `namedIgnored`
- L496 **export** fn `cardLabel`
- L513 **export** fn `shieldTriggerIgnored`
- L530 **export** fn `shieldTriggerLocked`
- L538 fn `ownerMatches`
- L542 fn `appliesToCreature`
- L552 fn `mergeKeywords`
- L566 **export** fn `keywords`
- L570 fn `keywordsImpl`
- L587 **export** fn `withoutAttackLocks`
- L593 **export** fn `ignoresAttackLocks`
- L597 **export** fn `power`
- L601 fn `powerImpl`
- L621 **export** fn `breakerCount`
- L639 fn `justDiving`
- L646 **export** fn `isUntargetable`
- L656 **export** fn `cannotBeAttacked`
- L662 **export** fn `oncePerTurnCostMods`
- L683 **export** fn `effectiveCost`
- L687 fn `effectiveCostImpl`
- L744 **export** fn `usesHyperEnergy`
- L752 **export** fn `sasageruCandidates`
- L764 **export** fn `minimalSacrifice`
- L779 **export** fn `playLimitReached`
- L794 **export** fn `isAura`
- L798 **export** fn `isCrossGear`
- L803 **export** fn `isGrCard`
- L808 **export** fn `canCross`
- L818 **export** fn `cannotLeaveNow`
- L828 **export** fn `cannotLose`
- L838 **export** fn `handProtected`
- L843 **export** fn `forcedAttackers`
- L848 **export** fn `entryBlocked`
- L859 **export** fn `useBlocked`
- L875 **export** fn `freeCross`
- L880 **export** fn `crossCost`
- L884 **export** fn `playRestriction`
- L917 **export** fn `isSummoningSick`
- L926 **export** fn `canAttackWith`
- L930 fn `canAttackWithImpl`
- L949 **export** fn `attackTargets`
- L953 fn `attackTargetsImpl`
- L990 **export** fn `blockersFor`
- L1015 **export** fn `targetCandidates`
- L1042 **export** fn `countQuantity`
- L1060 **export** fn `evalCondition`
- L1201 fn `simpleSpec`
- L1206 **export** fn `multiEvolveSpec`
- L1211 **export** fn `evolveSourceCandidates`
- L1224 **export** fn `validEvolveSources`
- L1234 **export** fn `defaultEvolveSources`
- L1247 **export** fn `evolutionBases`
- L1263 fn `matchesEvolvesFrom`
- L1272 **export** fn `canBeEvolutionSource`
- L1285 **export** fn `choosePayment`
- L1292 **export** fn `untappedPaySources`
- L1300 **export** fn `payMana`
- L1326 fn `assignCivs`
- L1344 **export** fn `altCost`
- L1359 **export** fn `altPayment`
- L1364 **export** fn `altUsable`
- L1378 **export** fn `canPlayAlt`
- L1386 **export** fn `fushigiCandidates`
- L1390 **export** fn `canPlay`
- L1394 fn `canPlayImpl`
- L1414 **export** fn `untappedManaCount`
- L1418 **export** fn `isIdle`
- L1422 **export** fn `instancesIn`
- L1427 **export** fn `attackSwapCandidates`
- L1452 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1062 · and:1064 · or:1066 · compare:1068 · attackedThisTurn:1073 · selfIsEvolution:1075 · summonedThisTurn:1081 · castThisTurn:1083 · turnTally:1085 · chosenDistinctNames:1095 · didNot:1099 · leftBattleThisTurn:1101 · enteredFreeThisTurn:1103 · nthAttackThisTurn:1105 · enteredNamedThisTurn:1107 · firstAttackThisTurn:1109 · crossed:1111 · entry:1115 · godLinked:1124 · shieldForce:1126 · selfPower:1130 · selfAttacking:1135 · civsInBattle:1137 · gearAttached:1149 · selfTapped:1153 · wonBattleThisTurn:1155 · selfEnteredThisTurn:1157 · attackedWithPower:1159 · subjectEnteredFree:1163 · enteredThisTurn:1165 · underCount:1169 · opponentTurn:1171 · inExtraTurn:1173 · shieldsBrokenThisTurn:1175 · playedFreeThisTurn:1177 · enteredByRevolution:1181 · usedThisTurn:1183 · chosenMatches:1185 · firstTapThisTurn:1189

