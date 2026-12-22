---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/queries.ts（1628行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L33 **export** fn `sealForQueries`
- L37 fn `cached`
- L47 **export** fn `def`
- L69 fn `creatureIfMet`
- L81 fn `asTamaseed`
- L89 fn `withGodLinks`
- L110 **export** fn `godLinkKinds`
- L117 **export** fn `psychicBackDef`
- L129 fn `withSouls`
- L149 fn `withSurvivors`
- L163 **export** fn `forbiddenDef`
- L187 **export** fn `isIgnored`
- L196 **export** fn `battleCards`
- L202 **export** fn `battleAndFields`
- L207 **export** fn `castleShields`
- L211 **export** fn `isCastleDef`
- L216 **export** fn `canSummonFromZone`
- L226 **export** fn `graveManaLocked`
- L232 **export** fn `zoneSummonSource`
- L249 fn `shieldCopyDef`
- L257 fn `hyperDef`
- L274 **export** fn `hyperizeCandidates`
- L292 **export** fn `manaHasAllCivs`
- L303 fn `payCivs`
- L310 fn `hasRace`
- L314 **export** fn `matchFilter`
- L324 **export** fn `matchTwinSpellSide`
- L333 fn `matchFilterImpl`
- L444 **export** fn `canTapAbility`
- L451 **export** fn `gearsOn`
- L456 **export** fn `matchFace`
- L478 **export** interface `ActiveStatic`
- L485 **export** fn `activeStatics`
- L489 fn `activeStaticsImpl`
- L510 **export** fn `abilitiesIgnored`
- L518 fn `turnIgnored`
- L532 fn `permanentIgnores`
- L543 **export** fn `spellEffectsIgnored`
- L550 fn `namedIgnored`
- L559 **export** fn `cardLabel`
- L576 **export** fn `shieldTriggerIgnored`
- L593 **export** fn `shieldTriggerLocked`
- L601 fn `ownerMatches`
- L605 fn `appliesToCreature`
- L615 fn `mergeKeywords`
- L630 **export** fn `keywords`
- L634 fn `keywordsImpl`
- L651 **export** fn `withoutAttackLocks`
- L657 **export** fn `ignoresAttackLocks`
- L661 **export** fn `power`
- L665 fn `powerImpl`
- L685 **export** fn `breakerCount`
- L705 fn `justDiving`
- L712 **export** fn `isUntargetable`
- L722 **export** fn `cannotBeAttacked`
- L728 **export** fn `oncePerTurnCostMods`
- L749 **export** fn `effectiveCost`
- L753 fn `effectiveCostImpl`
- L817 fn `civFloor`
- L822 **export** fn `evolveCount`
- L827 fn `bestEvolveTotal`
- L834 **export** fn `usesHyperEnergy`
- L842 **export** fn `sasageruCandidates`
- L854 **export** fn `minimalSacrifice`
- L869 **export** fn `playLimitReached`
- L884 **export** fn `isAura`
- L888 **export** fn `isCrossGear`
- L893 **export** fn `isGrCard`
- L898 **export** fn `canCross`
- L908 **export** fn `cannotLeaveNow`
- L918 **export** fn `cannotLose`
- L928 **export** fn `handProtected`
- L933 **export** fn `forcedAttackers`
- L938 **export** fn `entryBlocked`
- L949 **export** fn `useBlocked`
- L965 **export** fn `freeCross`
- L970 **export** fn `crossCost`
- L974 **export** fn `playRestriction`
- L1007 **export** fn `isSummoningSick`
- L1016 **export** fn `canAttackWith`
- L1020 fn `canAttackWithImpl`
- L1039 **export** fn `attackTargets`
- L1043 fn `attackTargetsImpl`
- L1080 **export** fn `blockersFor`
- L1105 **export** fn `targetCandidates`
- L1134 **export** fn `countQuantity`
- L1155 **export** fn `evalCondition`
- L1304 fn `simpleSpec`
- L1309 **export** fn `multiEvolveSpec`
- L1314 **export** fn `evolveSourceCandidates`
- L1327 **export** fn `validEvolveSources`
- L1338 **export** fn `defaultEvolveSources`
- L1362 **export** fn `evolutionBases`
- L1378 fn `matchesEvolvesFrom`
- L1387 **export** fn `canBeEvolutionSource`
- L1401 **export** fn `choosePayment`
- L1408 **export** fn `untappedPaySources`
- L1416 **export** fn `payMana`
- L1462 fn `assignCivs`
- L1480 **export** fn `altCost`
- L1502 **export** fn `altPayment`
- L1507 **export** fn `altPlaysOf`
- L1515 **export** fn `altUsable`
- L1529 **export** fn `canPlayAlt`
- L1537 **export** fn `fushigiCandidates`
- L1541 **export** fn `canPlay`
- L1545 fn `canPlayImpl`
- L1565 **export** fn `untappedManaCount`
- L1570 **export** fn `resolvingSpells`
- L1577 **export** fn `handCards`
- L1584 **export** fn `zoneList`
- L1588 **export** fn `isIdle`
- L1592 **export** fn `instancesIn`
- L1597 **export** fn `attackSwapCandidates`
- L1624 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1157 · and:1159 · or:1161 · compare:1163 · attackedThisTurn:1168 · selfIsEvolution:1170 · summonedThisTurn:1176 · castThisTurn:1178 · turnTally:1180 · chosenDistinctNames:1190 · didNot:1194 · leftBattleThisTurn:1196 · shieldLeftThisTurn:1198 · enteredFreeThisTurn:1200 · nthAttackThisTurn:1202 · enteredNamedThisTurn:1204 · firstAttackThisTurn:1206 · crossed:1208 · entry:1212 · godLinked:1221 · shieldForce:1223 · selfPower:1227 · paidWithRace:1232 · hadUnderCost:1234 · godLinkCount:1236 · selfAttacking:1238 · civsInBattle:1240 · gearAttached:1252 · selfTapped:1256 · wonBattleThisTurn:1258 · selfEnteredThisTurn:1260 · attackedWithPower:1262 · subjectEnteredFree:1266 · enteredThisTurn:1268 · underCount:1272 · opponentTurn:1274 · inExtraTurn:1276 · shieldsBrokenThisTurn:1278 · playedFreeThisTurn:1280 · enteredByRevolution:1284 · usedThisTurn:1286 · chosenMatches:1288 · firstTapThisTurn:1292

