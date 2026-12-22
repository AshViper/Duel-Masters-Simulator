---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/queries.ts（1649行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L34 **export** fn `sealForQueries`
- L38 fn `cached`
- L48 **export** fn `def`
- L70 fn `creatureIfMet`
- L82 fn `asTamaseed`
- L90 fn `withGodLinks`
- L111 **export** fn `godLinkKinds`
- L118 **export** fn `psychicBackDef`
- L130 fn `withSouls`
- L150 fn `withSurvivors`
- L164 **export** fn `forbiddenDef`
- L188 **export** fn `isIgnored`
- L197 **export** fn `battleCards`
- L203 **export** fn `battleAndFields`
- L208 **export** fn `castleShields`
- L212 **export** fn `isCastleDef`
- L217 **export** fn `canSummonFromZone`
- L227 **export** fn `canChargeCard`
- L235 **export** fn `graveManaLocked`
- L241 **export** fn `zoneSummonSource`
- L258 fn `shieldCopyDef`
- L266 fn `hyperDef`
- L283 **export** fn `hyperizeCandidates`
- L301 **export** fn `manaHasAllCivs`
- L312 fn `payCivs`
- L319 fn `hasRace`
- L323 **export** fn `matchFilter`
- L333 **export** fn `matchTwinSpellSide`
- L342 fn `matchFilterImpl`
- L454 **export** fn `canTapAbility`
- L461 **export** fn `gearsOn`
- L466 **export** fn `matchFace`
- L488 **export** interface `ActiveStatic`
- L495 **export** fn `activeStatics`
- L499 fn `activeStaticsImpl`
- L520 **export** fn `abilitiesIgnored`
- L528 fn `turnIgnored`
- L542 fn `permanentIgnores`
- L553 **export** fn `spellEffectsIgnored`
- L560 fn `namedIgnored`
- L569 **export** fn `cardLabel`
- L586 **export** fn `shieldTriggerIgnored`
- L603 **export** fn `shieldTriggerLocked`
- L611 fn `ownerMatches`
- L615 fn `appliesToCreature`
- L625 fn `mergeKeywords`
- L640 **export** fn `keywords`
- L644 fn `keywordsImpl`
- L661 **export** fn `withoutAttackLocks`
- L667 **export** fn `ignoresAttackLocks`
- L671 **export** fn `power`
- L675 fn `powerImpl`
- L695 **export** fn `breakerCount`
- L715 fn `justDiving`
- L722 **export** fn `isUntargetable`
- L732 **export** fn `cannotBeAttacked`
- L738 **export** fn `oncePerTurnCostMods`
- L759 **export** fn `effectiveCost`
- L763 fn `effectiveCostImpl`
- L827 fn `civFloor`
- L832 **export** fn `evolveCount`
- L837 fn `bestEvolveTotal`
- L844 **export** fn `usesHyperEnergy`
- L852 **export** fn `sasageruCandidates`
- L864 **export** fn `minimalSacrifice`
- L879 **export** fn `playLimitReached`
- L894 **export** fn `isAura`
- L898 **export** fn `isCrossGear`
- L903 **export** fn `isGrCard`
- L908 **export** fn `canCross`
- L918 **export** fn `cannotLeaveNow`
- L928 **export** fn `cannotLose`
- L938 **export** fn `handProtected`
- L943 **export** fn `forcedAttackers`
- L948 **export** fn `entryBlocked`
- L959 **export** fn `useBlocked`
- L975 **export** fn `freeCross`
- L980 **export** fn `crossCost`
- L984 **export** fn `playRestriction`
- L1017 **export** fn `isSummoningSick`
- L1026 **export** fn `canAttackWith`
- L1030 fn `canAttackWithImpl`
- L1049 **export** fn `attackTargets`
- L1053 fn `attackTargetsImpl`
- L1090 **export** fn `blockersFor`
- L1115 **export** fn `targetCandidates`
- L1144 **export** fn `countQuantity`
- L1166 **export** fn `evalCondition`
- L1317 fn `simpleSpec`
- L1322 **export** fn `multiEvolveSpec`
- L1327 **export** fn `evolveSourceCandidates`
- L1340 **export** fn `validEvolveSources`
- L1351 **export** fn `defaultEvolveSources`
- L1375 **export** fn `evolutionBases`
- L1391 fn `matchesEvolvesFrom`
- L1400 **export** fn `canBeEvolutionSource`
- L1414 **export** fn `choosePayment`
- L1421 **export** fn `untappedPaySources`
- L1429 **export** fn `payMana`
- L1475 fn `assignCivs`
- L1493 **export** fn `altCost`
- L1515 **export** fn `altPayment`
- L1520 **export** fn `altPlaysOf`
- L1535 **export** fn `altUsable`
- L1550 **export** fn `canPlayAlt`
- L1558 **export** fn `fushigiCandidates`
- L1562 **export** fn `canPlay`
- L1566 fn `canPlayImpl`
- L1586 **export** fn `untappedManaCount`
- L1591 **export** fn `resolvingSpells`
- L1598 **export** fn `handCards`
- L1605 **export** fn `zoneList`
- L1609 **export** fn `isIdle`
- L1613 **export** fn `instancesIn`
- L1618 **export** fn `attackSwapCandidates`
- L1645 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1168 · and:1170 · or:1172 · compare:1174 · attackedThisTurn:1179 · selfIsEvolution:1181 · summonedThisTurn:1187 · castThisTurn:1189 · turnTally:1191 · chosenDistinctNames:1201 · didNot:1205 · leftBattleThisTurn:1207 · shieldLeftThisTurn:1209 · enteredFreeThisTurn:1211 · nthAttackThisTurn:1213 · enteredNamedThisTurn:1215 · firstAttackThisTurn:1217 · crossed:1219 · entry:1223 · godLinked:1232 · shieldForce:1234 · selfPower:1238 · paidWithRace:1243 · hadUnderCost:1245 · godLinkCount:1247 · selfAttacking:1249 · civsInBattle:1251 · gearAttached:1263 · selfTapped:1267 · wonBattleThisTurn:1269 · selfEnteredThisTurn:1271 · attackedWithPower:1273 · subjectEnteredFree:1277 · enteredThisTurn:1279 · underCount:1283 · opponentTurn:1285 · inExtraTurn:1287 · shieldsBrokenThisTurn:1289 · playedFreeThisTurn:1291 · enteredByRevolution:1295 · usedThisTurn:1297 · chosenMatches:1299 · selfUntappedAtStart:1303 · firstTapThisTurn:1305

